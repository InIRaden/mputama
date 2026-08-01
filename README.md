# Enterprise Nexus

Kalau Anda ingin level perusahaan seperti PLN, Pertamina, Astra, maka sebaiknya jangan membuat website company profile statis. Buatlah Corporate Website + CMS (Content Management System) sehingga semua konten bisa dikelola oleh admin tanpa perlu mengubah kode program.

Berikut prompt yang lebih profesional dan lengkap:

PROMPT CORPORATE WEBSITE + CMS

Act as a Senior Enterprise Solution Architect, Senior UI/UX Designer, Product Manager, and Full Stack Developer.

Create a modern enterprise-grade Corporate Website with a complete Content Management System (CMS) for PT Mahesa Pilar Utama, a company specializing in Construction, Infrastructure Development, Engineering, Procurement, Industrial Services, and Project Management.

The website must be comparable in quality to corporate websites such as PLN, Pertamina, Astra, Hutama Karya, WIKA, Telkom Indonesia, and Jasa Marga.

The system must consist of:

Public Website

Home Page

Hero Banner Slider

Company Introduction

Company Statistics

Featured Services

Featured Projects

Latest News

Strategic Partners

Testimonials

CTA Section

About Us

Company History

Vision & Mission

Core Values

Organizational Structure

Management Team

Certifications

Awards & Achievements

Services

Dynamic Service Categories

Dynamic Service Detail Pages

Gallery per Service

Related Projects

Projects Portfolio

Dynamic Portfolio

Filter by Category

Filter by Year

Filter by Location

Search Project

Project Detail Page

News & Articles

News Categories

Article Tags

Search News

Related Articles

SEO Friendly URL

Careers

Job Vacancy Listing

Job Detail Page

Online Application Form

CV Upload

Candidate Database

Sustainability (ESG)

Environmental Programs

Social Responsibility

Governance

CSR Activities

Contact Us

Contact Form

Google Maps

Company Locations

Branch Offices

Media Center

Company Gallery

Videos

Publications

Annual Reports

ADMIN CMS PANEL

Dashboard

Display:

Total Visitors

Total Projects

Total Articles

Total Careers

Total Services

Website Statistics

Traffic Analytics

User Management

Role Based Access Control (RBAC)

Roles:

Super Admin

Full Access

Admin

Manage Content

Editor

Manage News & Media

HR

Manage Careers

Marketing

Manage Homepage & Promotion

Homepage Management

Admin can:

Manage Hero Slider

Manage CTA

Manage Statistics

Manage Featured Projects

Manage Featured Services

Manage Testimonials

Manage Partners

CRUD Full

About Us Management

CRUD:

Company Profile

History

Vision Mission

Core Values

Board of Directors

Organizational Structure

Awards

Certificates

Services Management

CRUD:

Service Categories

Service Details

Service Gallery

Service Banner

Projects Management

CRUD:

Project Name

Category

Client

Location

Project Value

Completion Date

Description

Multiple Images

Featured Project

Project Gallery Upload

News Management

CRUD:

Articles

Categories

Tags

Featured News

Draft / Publish

Rich Text Editor

Career Management

CRUD:

Job Vacancies

Job Requirements

Job Description

Online Applications

Applicant Tracking System:

New Applicant

Reviewed

Interview

Accepted

Rejected

Media Management

CRUD:

Images

Videos

Documents

Annual Reports

Company Profile PDF

Contact Management

View:

Contact Messages

Inquiries

Customer Requests

Status:

New

Processed

Closed

SEO Management

Manage:

Meta Title

Meta Description

Open Graph

Sitemap

Robots.txt

Website Settings

Manage:

Company Information

Logo

Favicon

Contact Information

Social Media

Google Analytics

Google Maps

Security Features

JWT Authentication

Refresh Token

Password Reset

Role Permission

Activity Logs

Audit Trail

CSRF Protection

Rate Limiting

TECHNOLOGY STACK

Frontend:

Next.js 15

React

TypeScript

Tailwind CSS

ShadCN UI

Framer Motion

Backend:

Golang

Gin Framework

Database:

PostgreSQL

Storage:

MinIO / AWS S3 Compatible

Authentication:

JWT

Refresh Token

Deployment:

Docker

Nginx

CI/CD

DATABASE MODULES

Tables:

users

roles

permissions

role_permissions

services

service_galleries

projects

project_galleries

articles

article_categories

article_tags

careers

applicants

testimonials

partners

banners

galleries

documents

contacts

settings

activity_logs

DESIGN REQUIREMENTS

Design style inspired by:

Corporate websites of large enterprises

Premium, clean, modern

High trust

Executive appearance

Responsive

Mobile First

Enterprise Dashboard

Professional Data Visualization

UI must look comparable to:

PLN

Pertamina

Astra International

Wijaya Karya

Telkom Indonesia

Goal:
Build a scalable enterprise corporate website with a professional public-facing website and a powerful CMS dashboard that allows non-technical staff to manage all company content without modifying source code.

Karena Anda sudah menggunakan Flutter + Golang + PostgreSQL di proyek lain, saya bahkan merekomendasikan arsitektur:

Website Publik: Next.js

Admin CMS: Next.js Admin Dashboard

Backend API: Golang Gin

Database: PostgreSQL Neon

Storage: MinIO/S3

Authentication: JWT + Refresh Token

Arsitektur ini jauh lebih profesional dan scalable dibanding WordPress, serta cocok jika PT Mahesa Pilar Utama nantinya berkembang menjadi perusahaan konstruksi skala nasional.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mputama.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a911a487-a2ea-43ac-aa23-560ce29b06e1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
