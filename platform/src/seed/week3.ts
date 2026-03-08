/**
 * Week 3 Assignment: S3 & Static Websites — Your First Live Product
 * Due: Sunday, March 15, 2026
 */

import type { Question } from '../types';

export const week3Assignment = {
  weekNumber: 3,
  title: 'S3 & Static Websites — Your First Live Product',
  description:
    'This week you will build a real React website using Claude Code, preview it locally with npm run dev, then deploy it to Amazon S3 and serve it to the world through CloudFront with HTTPS — exactly how real developers ship products.',
  dueDate: '2026-03-15',
  totalPoints: 100,
  questions: [

    // ── Section 1: Create Your React Project ─────────────────────────────────
    {
      id: 's1_header',
      type: 'section',
      label: '── SECTION 1: Create Your React Project ──',
      required: false,
    },
    {
      id: 'r1',
      type: 'resources',
      label: 'Read these before you start',
      required: false,
      links: [
        {
          title: 'Vite — Getting Started',
          url: 'https://vitejs.dev/guide/',
          description: 'Vite is the tool that creates and runs your React project. This guide explains what it is and how to use it.',
        },
        {
          title: 'React — Quick Start',
          url: 'https://react.dev/learn',
          description: 'Official React docs. A quick read to understand what React is before you start building.',
        },
        {
          title: 'npm — What is it?',
          url: 'https://docs.npmjs.com/about-npm',
          description: 'npm is the package manager you use to install React and run your project. This explains what it does.',
        },
      ],
    },
    {
      id: 'q1',
      type: 'yesno',
      label: 'Did you create a new React project using Vite?\n\nOpen your terminal and run these commands one at a time:\n\n  npm create vite@latest my-website -- --template react\n  cd my-website\n  npm install\n  npm run dev\n\nYou should see: ➜ Local: http://localhost:5173/\nOpen that URL in your browser — your React app is running!',
      required: true,
    },
    {
      id: 'q1_screenshot',
      type: 'screenshot',
      label: 'Screenshot of your terminal showing npm run dev running, and your browser open at http://localhost:5173 showing the default React app',
      required: true,
    },
    {
      id: 'q2',
      type: 'yesno',
      label: 'Did you open Claude Code inside your project folder and ask it to customize the website?\n\nIn your terminal (make sure you are inside the my-website folder):\n\n  claude\n\nThen ask Claude Code something like:\n  "This is a React + Vite project. Replace the default app with a personal landing page for me. My name is [your name]. Include a short bio, a section about what I am learning (AWS, cloud, AI), and make it look clean and professional."\n\nClaude Code will read your files and rewrite them for you.',
      required: true,
    },
    {
      id: 'q2_screenshot',
      type: 'screenshot',
      label: 'Screenshot of Claude Code running inside your project folder and editing your React files',
      required: true,
    },
    {
      id: 'q3',
      type: 'text',
      label: 'What exact prompt did you give Claude Code to build your website? Copy it here.\n\n(e.g. "This is a React + Vite project. Replace the default app with a personal landing page. My name is Kulwinder Singh. I am learning AWS, cloud computing, and AI at Ohio University. Include a header with my name, a bio section, a section about what I am learning, and a footer. Make it look modern and clean.")',
      required: true,
    },
    {
      id: 'q4',
      type: 'text',
      label: 'Describe your finished landing page — what sections does it have? What did you include?\n\n(e.g. "My page has a header with my name and a tagline, a bio section about where I am from, a section showing what I am learning like AWS and Python, and a footer with my email. Claude Code also added some CSS styling to make it look nice.")',
      required: true,
    },
    {
      id: 'q4_screenshot',
      type: 'screenshot',
      label: 'Screenshot of your finished website running locally at http://localhost:5173 — should show YOUR name and content, not the default React app',
      required: true,
    },

    // ── Section 2: Build & Upload to S3 ──────────────────────────────────────
    {
      id: 's2_header',
      type: 'section',
      label: '── SECTION 2: Build & Upload to S3 ──',
      required: false,
    },
    {
      id: 'r2',
      type: 'resources',
      label: 'How to build your project and set up S3',
      required: false,
      links: [
        {
          title: 'Vite — Building for Production',
          url: 'https://vitejs.dev/guide/build.html',
          description: 'What npm run build does — it compiles your React code into plain HTML/CSS/JS files ready for deployment.',
        },
        {
          title: 'Creating an S3 bucket',
          url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/create-bucket-overview.html',
          description: 'Step-by-step guide to creating your first S3 bucket.',
        },
        {
          title: 'Configuring a static website on S3',
          url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/HostingWebsiteOnS3Setup.html',
          description: 'How to enable static website hosting and set the index document on your bucket.',
        },
        {
          title: 'AWS CLI S3 Commands',
          url: 'https://docs.aws.amazon.com/cli/latest/reference/s3/',
          description: 'Reference for all AWS CLI s3 commands — mb, cp, sync, website, and more.',
        },
      ],
    },
    {
      id: 'q5',
      type: 'yesno',
      label: 'Did you run npm run build to create your production-ready files?\n\nInside your my-website folder, run:\n\n  npm run build\n\nThis compiles your React code into a dist/ folder containing plain HTML, CSS, and JavaScript — the files you will upload to S3.\n\n(You can ask Claude Code: "Run npm run build for me and explain what the dist folder contains")',
      required: true,
    },
    {
      id: 'q5_screenshot',
      type: 'screenshot',
      label: 'Screenshot of your terminal after running npm run build, showing the dist/ folder was created (you should see something like: dist/index.html, dist/assets/...)',
      required: true,
    },
    {
      id: 'q6',
      type: 'yesno',
      label: 'Did you create an S3 bucket using the AWS CLI?\n\nAsk Claude Code: "Create an S3 bucket called [yourname]-website in us-east-1 using the AWS CLI and make it public so it can serve a website"\n\nClaude Code will run something like:\n  aws s3 mb s3://kulwinder-website --region us-east-1',
      required: true,
    },
    {
      id: 'q6a',
      type: 'text',
      label: 'What is the full name of your S3 bucket?\n\n(e.g. kulwinder-website or sachin-website — must be globally unique, so add your name)',
      required: true,
    },
    {
      id: 'q6_screenshot',
      type: 'screenshot',
      label: 'Screenshot of your bucket listed in the AWS S3 Console (S3 → Buckets)',
      required: true,
    },
    {
      id: 'q7',
      type: 'yesno',
      label: 'Did you upload your dist/ folder to S3 using the AWS CLI?\n\nAsk Claude Code: "Upload my dist folder to my S3 bucket using the AWS CLI"\n\nClaude Code will run something like:\n  aws s3 sync dist/ s3://kulwinder-website --delete\n\nThis uploads ALL the files in dist/ at once — much better than uploading one file at a time.',
      required: true,
    },
    {
      id: 'q7_screenshot',
      type: 'screenshot',
      label: 'Screenshot of the files listed inside your S3 bucket in the console — you should see index.html and an assets/ folder',
      required: true,
    },
    {
      id: 'q8',
      type: 'yesno',
      label: 'Did you enable Static Website Hosting on your S3 bucket?\n\nS3 Console → your bucket → Properties → Static website hosting → Enable\nSet the Index document to: index.html\nLeave Error document blank.\n\n(Or ask Claude Code: "Enable static website hosting on my S3 bucket using the AWS CLI")',
      required: true,
    },
    {
      id: 'q8_screenshot',
      type: 'screenshot',
      label: 'Screenshot of the Static website hosting settings showing Enabled, with index.html as the index document and the website endpoint URL visible at the bottom',
      required: true,
    },
    {
      id: 'q9',
      type: 'text',
      label: 'What is your S3 static website endpoint URL?\n\n(Looks like: http://kulwinder-website.s3-website-us-east-1.amazonaws.com)\nFind it under: S3 → your bucket → Properties → Static website hosting → Bucket website endpoint',
      required: true,
    },

    // ── Section 3: CloudFront Distribution ───────────────────────────────────
    {
      id: 's3_header',
      type: 'section',
      label: '── SECTION 3: CloudFront Distribution ──',
      required: false,
    },
    {
      id: 'r3',
      type: 'resources',
      label: 'How to set up CloudFront',
      required: false,
      links: [
        {
          title: 'Getting started with CloudFront',
          url: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/GettingStarted.SimpleDistribution.html',
          description: 'Official walkthrough for creating your first CloudFront distribution.',
        },
        {
          title: 'CloudFront + S3 — How it works',
          url: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html',
          description: 'Explains how CloudFront sits in front of S3 and what options you have.',
        },
      ],
    },
    {
      id: 'q10',
      type: 'yesno',
      label: 'Did you create a CloudFront distribution pointing to your S3 website endpoint?\n\nAWS Console → CloudFront → Create distribution\n• Origin domain: paste your S3 website endpoint URL from above (the http://... one)\n• Viewer protocol policy: Redirect HTTP to HTTPS\n• Leave everything else as default → Create distribution\n\nDeployment takes 5–10 minutes. Wait until status shows "Enabled".',
      required: true,
    },
    {
      id: 'q10_screenshot',
      type: 'screenshot',
      label: 'Screenshot of your CloudFront distribution in the console showing Status: Enabled and your domain name (xxxxxxxxxxxx.cloudfront.net)',
      required: true,
    },
    {
      id: 'q11',
      type: 'text',
      label: 'What is your CloudFront domain URL?\n\n(Format: https://xxxxxxxxxxxx.cloudfront.net — copy it from the CloudFront console under "Domain name")',
      required: true,
    },
    {
      id: 'q11a',
      type: 'yesno',
      label: 'Did you open your CloudFront URL in a browser and see your React website load over HTTPS?',
      required: true,
    },
    {
      id: 'q11_screenshot',
      type: 'screenshot',
      label: 'Screenshot of your React landing page loaded in the browser at the CloudFront HTTPS URL — make sure the address bar is visible showing https:// and your name/content is on the page',
      required: true,
    },

    // ── Section 4: Claude Code Commands You Used ──────────────────────────────
    {
      id: 's4_header',
      type: 'section',
      label: '── SECTION 4: Claude Code Commands You Used ──',
      required: false,
    },
    {
      id: 'q12',
      type: 'text',
      label: 'List every Claude Code command or prompt you used this week. What did each one do?\n\n(e.g.\n• "Create a React + Vite project called my-website" → Claude ran npm create vite@latest for me\n• "Replace the default app with a personal landing page for Kulwinder" → Claude rewrote App.jsx and App.css\n• "Run npm run build and explain the dist folder" → Claude built the project and explained the output files\n• "Create an S3 bucket called kulwinder-website in us-east-1 and make it public" → Claude ran aws s3 mb and set the bucket policy\n• "Upload my dist folder to my S3 bucket" → Claude ran aws s3 sync dist/ s3://kulwinder-website)',
      required: true,
    },
    {
      id: 'q12_screenshot',
      type: 'screenshot',
      label: 'Screenshot of Claude Code helping you with either the React build or an AWS CLI command — your choice of which moment to capture',
      required: true,
    },
    {
      id: 'q13',
      type: 'text',
      label: 'What was the most useful thing Claude Code did for you this week? What would have been harder or taken longer without it?\n\n(e.g. "Writing the React component from scratch would have taken me hours. Claude Code wrote the whole layout in 30 seconds and I just changed my name and bio." or "I had no idea what the aws s3 sync command was — Claude Code found it and explained the --delete flag.")',
      required: true,
    },

    // ── Section 5: Understanding Check ───────────────────────────────────────
    {
      id: 's5_header',
      type: 'section',
      label: '── SECTION 5: Understanding Check ──',
      required: false,
    },
    {
      id: 'q14',
      type: 'text',
      label: 'What does npm run dev do, and why is it useful while you are building a website?\n\n(e.g. think about what happens when you change a file — does the browser update automatically? What is the difference between running dev mode vs the finished built version?)',
      required: true,
    },
    {
      id: 'q15',
      type: 'text',
      label: 'What does npm run build do, and why do you need it before uploading to S3?\n\n(e.g. your React code uses JSX and modern JavaScript that browsers do not understand directly — what does the build step convert it into? What is in the dist/ folder?)',
      required: true,
    },
    {
      id: 'q16',
      type: 'text',
      label: 'In your own words — what is Amazon S3 and what kinds of things can you store in it? Give at least 2 real examples beyond websites.\n\n(e.g. user profile photos uploaded to an app, database backups, log files from a server, video files for a streaming service, or PDF invoices emailed to customers)',
      required: true,
    },
    {
      id: 'q17',
      type: 'text',
      label: 'What is CloudFront and why is it faster or better than just using the S3 website URL directly?\n\n(Hint: think about edge locations. e.g. if your S3 bucket is in us-east-1 and someone visits from India, their request travels all the way to Virginia. What does CloudFront do differently?)',
      required: true,
    },
    {
      id: 'q18',
      type: 'text',
      label: 'The S3 URL loads over HTTP. The CloudFront URL loads over HTTPS. What is the difference, and why does HTTPS matter?\n\n(e.g. think about what "encrypted" means, what a browser shows when a site is not secure, and whether you would enter your password on an HTTP site)',
      required: true,
    },

    // ── Section 6: Reflection ─────────────────────────────────────────────────
    {
      id: 's6_header',
      type: 'section',
      label: '── SECTION 6: Reflection ──',
      required: false,
    },
    {
      id: 'q19',
      type: 'yesno',
      label: 'Did you run into any problems this week?',
      required: true,
    },
    {
      id: 'q19a',
      type: 'text',
      label: 'If yes — describe what went wrong and how you solved it (or what you tried). No worries if you couldn\'t fix it.\n\n(e.g. "I got an AccessDenied error when uploading to S3 — I asked Claude Code and it helped me add a public bucket policy." or "CloudFront showed the old page after I re-uploaded — I had to wait for the cache to expire.")',
      required: false,
    },
    {
      id: 'q20',
      type: 'text',
      label: 'Week 3 Feeling Check — You now have a live React website on the internet! How confident do you feel this week? (1–5) and why?\n\n(e.g. "4 — I understood most of it. The npm run build step confused me at first but once Claude Code explained what dist/ was it made sense." or "3 — The AWS setup was a lot of steps but Claude Code guided me through every command.")',
      required: true,
    },

  ] satisfies Question[],
};
