# DocHub - Premium Document Sharing Platform

## Overview
DocHub is a web-based document sharing platform where an admin can upload documents, and users can request access after making payment.

## Features
- Admin can upload documents (PDF, DOC, PPT, etc.)
- Users can browse available documents
- Payment verification system (M-Pesa: 0119344200)
- Access request management
- Review and rating system
- Secure admin panel with password protection

## Setup Instructions

### 1. Basic Setup
1. Download all files to your computer2. Keep all files in the same folder
3. Open `index.html` in your web browser

### 2. Admin Configuration
- Default admin password: `admin123`
- To change the password, edit line 2 in `app.js`:
  ```javascript
  const ADMIN_PASSWORD = 'your_new_password';