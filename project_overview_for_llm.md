# ZCab Taxi Booking Platform - Project Overview

## 1. Introduction
This document provides a comprehensive overview of the ZCab Taxi Booking Platform development progress. It is intended to provide context for AI coding assistants regarding the current state of the architecture, tech stack, and implemented features.

## 2. Tech Stack Ecosystem
The project is organized into four main interconnected applications:
1.  **Backend (`/backend`)**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL.
    -   *Features*: REST APIs, JWT authentication, role-based access control (ADMIN, CUSTOMER, DRIVER), Stripe Payment Intents, `node-cron` for automated background jobs (e.g., hourly invoice generation), and `socket.io` for real-time WebSocket GPS tracking.
2.  **Admin Dashboard (`/admin`)**: Next.js (App Router), React, Tailwind CSS, `@tanstack/react-query`, Recharts.
    -   *Features*: Authentication layout, analytical overview, CRUD dashboards for Bookings, Routes, Customers, and Drivers, plus a Live Map utilizing WebSockets (`socket.io-client`).
3.  **Customer App (`/customer-app`)**: React Native, Expo, `@react-navigation/native-stack`, `@stripe/stripe-react-native`.
    -   *Features*: Registration/Login, Fixed Route Selection, Booking Creation, Stripe Checkout, and Booking History.
4.  **Driver App (`/driver-app`)**: React Native, Expo, `@react-navigation/native-stack`.
    -   *Features*: Autonomous Driver Login workspace, Assigned Booking status cycling (IN_PROGRESS -> COMPLETED), and Background Live GPS coordinate broadcasting via Socket.io.

## 3. Database Schema (Prisma)
The database is structured to support the core booking flow:
-   **User**: Handles authentication and holds `role` (ADMIN, CUSTOMER, DRIVER).
-   **DriverProfile**: Links to driver Users, storing vehicle information and verification status.
-   **Route**: Pre-defined Point-A to Point-B routes with base pricing.
-   **Booking**: The core entity connecting Customer, Driver, Route, and Payment. Tracks `status` (PENDING, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED).
-   **Payment**: Logs Stripe interactions and correlates to Bookings.
-   **Invoice**: Generated via `node-cron` hourly scripts for completed bookings that lack an invoice.
-   **Location**: Transient tables/sockets for driver GPS tracking.

## 4. Work Completed to Date
All structural foundations and core features mapping to a typical Ride-Hailing MVP have been successfully deployed. Both Type System strictly compiles, and linting constraints have been successfully met. 

### Backend APIs & Services:
- [x] Prisma initialized with PostgreSQL (`@prisma/adapter-pg` implementation to bypass V7 driver limitations).
- [x] Standard CRUD endpoints implemented (`/auth`, `/users`, `/routes`, `/bookings`, `/payments`).
- [x] Stripe webhook listeners verified.
- [x] `node-cron` scheduled tasks for invoice generation logic integrated and functional.
- [x] `socket.io` server attached to the HTTP node server for WebSockets payload broadcasting.

### Customer & Driver Expo Mobile Apps:
- [x] Stripped out `expo-router` in favor of traditional `@react-navigation/native-stack` architectural stacks.
- [x] Implemented API interceptors (`axios`) connecting to the central `EXPO_PUBLIC_API_URL`.
- [x] Successfully linked React Native Stripe SDK to the Node backend intent generators.
- [x] Reconciled foreground tracking via `expo-location` tied safely to `socket.io-client` contexts decoupled from view rendering logic.

### Admin Dashboard (Next.js):
- [x] Implemented Token-protected route wrappers. Fixed cascading `setState` hydration mismatch issues.
- [x] Completed responsive CRUD dashboards for platform administration.
- [x] Live Map terminal successfully receiving and logging Driver telemetry over secure WebSockets.
- [x] Corrected strict Typescript typing for all API payload casts, interfaces, and chart tooltip formatters.

## 5. Current State & Immediate Next Steps
-   **Zero Linting Errors:** All prior IDE warnings, strictly typed casting errors (`any`), and missing React Hook Dependencies (`exhaustive-deps`) have been meticulously cleared.
-   **Servers & Processes:**
    -   Backend API Development Server is stable and active.
    -   Next.js Admin Dashboard is stable and active.
    -   Customer / Driver Expo clients are fully functional and ready to be compiled to mobile OS simulators.

**Potential areas for future feature enhancements (Ideal context for next tasks):**
1. Refining UI/UX boundaries for the Expo mobile apps using premium mapping aesthetics (e.g. Mapbox).
2. Enabling Push Notifications via Firebase or Expo standard APNS/FCM when booking statuses change (e.g., DRIVER ARRIVED).
3. Transitioning the mock analytics on the Admin Dashboard to real aggregated SQL endpoints.
