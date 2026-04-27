# 🩸 Blood Bank Management System

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-18-blue)
![Go](https://img.shields.io/badge/Go-1.23-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)

## 📋 ওভারভিউ

এটি একটি **পূর্ণাঙ্গ ব্লাড ব্যাংক ম্যানেজমেন্ট সিস্টেম** যেখানে ইউজাররা রক্ত দান করতে পারে, রক্তের প্রয়োজন জানাতে পারে, এবং অ্যাডমিনরা সম্পূর্ণ সিস্টেম মনিটর করতে পারে। প্রোজেক্টটি **MERN এর মতো কিন্তু Go + React** কম্বিনেশন ব্যবহার করে তৈরি।

### 🎯 মূল বৈশিষ্ট্য

| বৈশিষ্ট্য | বর্ণনা |
|-----------|--------|
| 🔐 **অথেনটিকেশন** | JWT ভিত্তিক লগইন/রেজিস্ট্রেশন |
| 🩸 **ব্লাড ডোনেশন** | ৯০ দিনের নিয়ম সহ ডোনেশন ফর্ম |
| 🔍 **ডোনার সার্চ** | ব্লাড গ্রুপ বা জেলা অনুযায়ী ডোনার খোঁজা |
| 📦 **স্টক ম্যানেজমেন্ট** | ব্লাড স্টক যোগ/কম/দেখার ব্যবস্থা |
| 📋 **রিকোয়েস্ট সিস্টেম** | ব্লাড রিকোয়েস্ট ও অ্যাপ্রুভাল |
| 👑 **অ্যাডমিন প্যানেল** | সম্পূর্ণ কন্ট্রোল প্যানেল |
| 💬 **কন্ট্যাক্ট ফর্ম** | ইউজার থেকে অ্যাডমিনে মেসেজ |
| 📱 **রেসপনসিভ** | মোবাইল, ট্যাব, ডেস্কটপ ফ্রেন্ডলি |

---

## 👑 অ্যাডমিন লগইন তথ্য

> **গুরুত্বপূর্ণ:** নিচের তথ্য ব্যবহার করে অ্যাডমিন প্যানেলে প্রবেশ করুন

| ফিল্ড | মান |
|-------|-----|
| 📧 **Email** | `zahid@gmail.com` |
| 🔒 **Password** | `123456` |
| 👤 **Role** | Super Admin |

### ডেমো ইউজার অ্যাকাউন্ট (পরীক্ষার জন্য)

| টাইপ | Email | Password |
|------|-------|----------|
| 👑 অ্যাডমিন | `zahid@gmail.com` | `123456` |
| 👤 সাধারণ ইউজার | `test@gmail.com` | `123456` |
| 👤 সাধারণ ইউজার | `user@example.com` | `123456` |

---

## 🛠️ টেকনোলজি স্ট্যাক

### ফ্রন্টএন্ড
```yaml
Framework: React 18
Build Tool: Vite
Routing: React Router DOM v6
Styling: CSS-in-JS (Inline Styles)
HTTP Client: Fetch API
State Management: React Context API



Blood-Bank/
│
├── 📁 frontend/                    # React ফ্রন্টএন্ড
│   ├── 📁 src/
│   │   ├── 📁 components/          # পুনঃব্যবহারযোগ্য কম্পোনেন্ট
│   │   │   ├── Navbar.jsx          # নেভিগেশন বার
│   │   │   ├── PrivateRoute.jsx    # প্রটেক্টেড রাউট
│   │   │   └── AdminRoute.jsx      # অ্যাডমিন রাউট
│   │   ├── 📁 pages/               # পেজ কম্পোনেন্ট
│   │   │   ├── HomePage.jsx        # হোম পেজ
│   │   │   ├── SignIn.jsx          # লগইন পেজ
│   │   │   ├── SignUp.jsx          # রেজিস্ট্রেশন পেজ
│   │   │   ├── DonateBlood.jsx     # ব্লাড ডোনেশন পেজ
│   │   │   ├── IndeedBlood.jsx     # ব্লাড সার্চ পেজ
│   │   │   ├── Contact.jsx         # কন্ট্যাক্ট পেজ
│   │   │   └── Admin.jsx           # অ্যাডমিন ড্যাশবোর্ড
│   │   ├── 📁 context/             # Context API
│   │   │   └── AuthContext.jsx     # অথেনটিকেশন কন্টেক্সট
│   │   ├── 📁 services/            # API সার্ভিস
│   │   │   └── api.js              # সব API কল
│   │   ├── App.jsx                 # মূল অ্যাপ
│   │   └── main.jsx                # এন্ট্রি পয়েন্ট
│   ├── index.html
│   └── package.json
│
└── 📁 backend/                     # Go ব্যাকএন্ড
    ├── 📁 cmd/
    │   └── 📁 server/
    │       └── main.go             # সার্ভার এন্ট্রি পয়েন্ট
    ├── 📁 internal/
    │   ├── 📁 config/
    │   │   └── config.go           # কনফিগারেশন
    │   ├── 📁 controllers/         # বিজনেস লজিক
    │   │   ├── auth.go             # অথেনটিকেশন
    │   │   ├── donor.go            # ডোনার ম্যানেজমেন্ট
    │   │   ├── bloodStock.go       # স্টক ম্যানেজমেন্ট
    │   │   ├── bloodRequest.go     # রিকোয়েস্ট ম্যানেজমেন্ট
    │   │   └── contact.go          # কন্ট্যাক্ট ম্যানেজমেন্ট
    │   ├── 📁 models/              # ডাটা মডেল
    │   │   ├── user.go
    │   │   ├── donor.go
    │   │   ├── bloodStock.go
    │   │   ├── bloodRequest.go
    │   │   └── contact.go
    │   ├── 📁 routes/
    │   │   └── routes.go           # API রাউটস
    │   └── 📁 middleware/
    │       └── auth.go             # অথ মিডলওয়্যার
    ├── .env                        # এনভায়রনমেন্ট ভেরিয়েবল
    ├── go.mod                      # Go মডিউল
    └── go.sum