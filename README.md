# Dhrudhi Labs - Main Business Website

> Professional corporate website for Dhrudhi Labs showcasing our innovative mobile applications and services

## 🏢 Overview

This is the main business website for Dhrudhi Labs, designed to showcase our company, services, and portfolio of mobile applications. The site serves as the central hub that links to our various app-specific landing pages.

## 🌐 Site Architecture

**Main Site Structure:**
- `dhrudhi.in` - Main business website (this repository)
- `dhrudhi.in/svarah` - Svarah AAC app (separate repository)
- `dhrudhi.in/[future-app]` - Future applications (separate repositories)

## 📁 Project Structure

```
dhrudhi-main-site/
├── docs/                          # Project documentation
│   ├── README.md                  # Detailed documentation
│   ├── CHANGELOG.md               # Version history
│   ├── CONTRIBUTING.md            # Contribution guidelines
│   └── DEPLOYMENT.md              # Deployment instructions
├── src/                           # Source files
│   ├── pages/                     # HTML pages
│   │   ├── index.html             # Main landing page
│   │   ├── about.html             # About company
│   │   ├── services.html          # Services offered
│   │   ├── portfolio.html         # App portfolio
│   │   ├── contact.html           # Contact information
│   │   └── privacy.html           # Privacy policy
│   ├── styles/                    # CSS stylesheets
│   │   ├── main.css               # Main stylesheet
│   │   ├── components.css         # Component styles
│   │   └── responsive.css         # Responsive design
│   ├── scripts/                   # JavaScript files
│   │   ├── main.js                # Main functionality
│   │   ├── animations.js          # Page animations
│   │   └── contact.js             # Contact form handling
│   └── assets/                    # Static assets
│       ├── images/                # Image files
│       │   ├── logo/              # Company logos
│       │   ├── team/              # Team photos
│       │   ├── portfolio/         # App screenshots
│       │   └── graphics/          # Design elements
│       ├── icons/                 # Icon files
│       └── videos/                # Video content
├── config/                        # Configuration files
│   ├── firebase.json              # Firebase hosting config
│   └── .firebaserc                # Firebase project config
├── .github/                       # GitHub workflows
│   └── workflows/
│       └── deploy.yml             # Automated deployment
├── .gitignore                     # Git ignore rules
├── LICENSE                        # Project license
└── README.md                      # This file
```

## 🎯 Website Sections

### Main Landing Page
- **Hero Section**: Company introduction with mission statement
- **Services**: Core offerings (Mobile App Development, UI/UX Design, etc.)
- **Portfolio**: Showcase of current apps with links to their dedicated sites
- **About**: Company story and team information
- **Contact**: Get in touch form and information

### App Portfolio Integration
Each app gets:
- **Card on main site**: Brief description with link to dedicated site
- **Separate subdomain/path**: `dhrudhi.in/[app-name]` for full landing page
- **Cross-linking**: Easy navigation between main site and app sites

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: Modern CSS with custom properties and responsive design
- **Hosting**: Firebase Hosting with custom domain
- **CI/CD**: GitHub Actions for automated deployment
- **Analytics**: Google Analytics integration

## 🚀 Deployment Strategy

### Main Site Deployment
- **Domain**: `dhrudhi.in` (root domain)
- **Hosting**: Firebase Hosting
- **SSL**: Automatic HTTPS via Firebase
- **CDN**: Global content delivery

### App Integration
- **Subdirectories**: `/svarah`, `/[future-apps]`
- **Firebase Rewrites**: Route app paths to respective repositories
- **Cross-domain**: Maintain consistent branding and navigation

## 📱 Current Applications

### Svarah AAC App
- **Description**: Augmentative and Alternative Communication app
- **Status**: Live - separate repository and deployment
- **Access**: `dhrudhi.in/svarah`
- **Repository**: `dhrudhi/Svarah.git`

### Future Applications
- **Placeholder**: Ready for additional apps
- **Structure**: Each app gets its own repository and subdirectory
- **Integration**: Automatic portfolio updates

## 🔧 Development Workflow

### Local Development
1. Clone the repository
2. Open `src/pages/index.html` for testing
3. Use live server for development
4. Test responsive design across devices

### Adding New Apps
1. Create separate repository for app landing page
2. Add app card to main site portfolio section
3. Configure Firebase rewrites for routing
4. Update portfolio and navigation

### Deployment Process
- **Automatic**: Push to main branch triggers deployment
- **Preview**: Pull requests get preview deployments
- **Production**: Main branch deploys to `dhrudhi.in`

## 📞 Contact Information

- **Website**: https://dhrudhi.in
- **Email**: support@dhrudhi.in
- **Business**: Dhrudhi Labs - Mobile App Development

## 📄 License

Copyright © 2025 Dhrudhi Labs - All Rights Reserved

---

**Building innovative mobile solutions that make a difference** 🚀