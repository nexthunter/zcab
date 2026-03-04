import cron from 'node-cron';
import prisma from '../config/prisma';

// Run every hour to check for completed bookings that need invoices
// Example schedule: '0 * * * *' runs at minute 0 of every hour
export const startCronJobs = () => {
    cron.schedule('0 * * * *', async () => {
        console.log('Running background cron job: Generating Invoices.');

        try {
            // Find bookings that are COMPLETED but do not have an invoice generated yet
            const bookingsWithoutInvoices = await prisma.booking.findMany({
                where: {
                    status: 'COMPLETED',
                    payment_status: 'PAID',
                    invoice: {
                        is: null
                    }
                },
                include: {
                    customer: true,
                    driver: true,
                    route: true
                }
            });

            for (const booking of bookingsWithoutInvoices) {
                // Generate a random invoice number or sequence
                const invoiceNumber = `INV-${Date.now()}-${booking.id.substring(0, 4).toUpperCase()}`;

                // Mock PDF URL generation - in production, you would use pdfkit or puppeteer
                // to generate the PDF Buffer and upload to AWS S3, receiving a public url back.
                const mockPdfUrl = `https://zcab-storage.s3.amazonaws.com/invoices/${invoiceNumber}.pdf`;

                if (booking.driver_id) {
                    await prisma.invoice.create({
                        data: {
                            booking_id: booking.id,
                            driver_id: booking.driver_id,
                            invoice_number: invoiceNumber,
                            total_amount: booking.total_price,
                            pdf_url: mockPdfUrl
                        }
                    });
                }

                console.log(`Successfully generated invoice ${invoiceNumber} for booking ${booking.id}`);
                // Optionally trigger an email to the customer with SendGrid here.
            }

        } catch (error) {
            console.error('Error during invoice cron execution:', error);
        }
    });

    console.log('Cron jobs initialized successfully.');
};
