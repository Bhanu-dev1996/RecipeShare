export const LEGAL_EFFECTIVE_DATE = "December 3, 2026";
export const LEGAL_VERSION = "v1.0-draft";

export const COOKIE_STORAGE_INVENTORY = [
  {
    name: "recipeshare_supabase_session",
    storage: "localStorage or sessionStorage",
    provider: "RecipeShare / Supabase Auth",
    category: "Essential",
    purpose:
      "Stores your active authentication session token. Persisted in localStorage when 'Remember me' is checked, or sessionStorage for the current tab session.",
    duration: "Until sign-out or session expiration (tab close if Remember me is unchecked)",
  },
  {
    name: "recipeshare_recovery_session",
    storage: "sessionStorage",
    provider: "RecipeShare / Supabase Auth",
    category: "Essential",
    purpose:
      "Temporarily holds a single-use recovery token during password reset and is cleared immediately after updating your password.",
    duration: "Current tab session or until password reset completes",
  },
  {
    name: "recipeshare_pkce_verifier",
    storage: "sessionStorage",
    provider: "RecipeShare Auth",
    category: "Essential",
    purpose:
      "Holds temporary PKCE cryptographic verifier state during Google OAuth callback verification.",
    duration: "Single OAuth redirect flow",
  },
  {
    name: "recipeshare_auth_return_to",
    storage: "sessionStorage",
    provider: "RecipeShare Auth",
    category: "Essential",
    purpose:
      "Remembers your validated internal destination path (e.g., /feed) across an OAuth login redirect.",
    duration: "Consumed on callback",
  },
  {
    name: "recipeshare_cookie_consent",
    storage: "localStorage",
    provider: "RecipeShare",
    category: "Essential",
    purpose:
      "Records your cookie and storage preference choice, consent version, and timestamp so we respect your selection.",
    duration: "Persistent until cleared or changed in Cookie Settings",
  },
  {
    name: "recipeshare_v2_state",
    storage: "localStorage",
    provider: "RecipeShare",
    category: "Preferences (Optional)",
    purpose:
      "Stores local UI preferences such as dietary filter defaults, meal planner entries, and grocery checklist state.",
    duration: "Persistent until cleared or disabled in Cookie Settings",
  },
];

export const LEGAL_DOCS = {
  terms: {
    route: "/terms",
    title: "Terms of Service",
    categoryLabel: "Legal & Policy",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    version: LEGAL_VERSION,
    summary:
      "Rules and responsibilities for using RecipeShare, publishing culinary content, and participating in our community.",
    statusNote:
      "Proposed draft terms aligned with currently implemented RecipeShare features; subject to legal counsel review prior to commercial launch.",
    sections: [
      {
        id: "eligibility-and-accounts",
        title: "Eligibility and accounts",
        paragraphs: [
          "Use RecipeShare only if you meet the applicable minimum age in your jurisdiction and can lawfully enter into these terms.",
          "You are responsible for keeping your login credentials secure, providing accurate account information, and notifying support if you suspect unauthorized access.",
        ],
      },
      {
        id: "service-and-acceptable-use",
        title: "Service and acceptable use",
        paragraphs: [
          "RecipeShare provides tools to discover, publish, save, scale, and share recipes with other home cooks.",
          "Do not harass or abuse others, impersonate creators, distribute spam, upload malicious files, scrape protected data, or violate applicable law.",
        ],
      },
      {
        id: "user-content-and-ownership",
        title: "User content and ownership",
        paragraphs: [
          "You retain ownership of original recipes, headnotes, and photographs you create.",
          "By publishing public content on RecipeShare, you grant RecipeShare a non-exclusive, worldwide, royalty-free license to host, store, resize, display, and distribute your published content as needed to operate and promote the service while your content remains published (subject to backup retention windows upon deletion).",
          "You must own or hold valid permission for any photos, text, or media you upload.",
        ],
      },
      {
        id: "moderation-and-termination",
        title: "Moderation and termination",
        paragraphs: [
          "Content or accounts that violate these Terms or our Community Guidelines may be restricted, hidden, or suspended following moderation review.",
          "Users may request a moderation review or appeal via Contact & Support, and may request account deletion from Account Settings or Support.",
        ],
      },
      {
        id: "availability-and-liability",
        title: "Availability and liability",
        paragraphs: [
          "Recipes are community-contributed and may contain typographical or preparation errors. Always follow safe food handling and verify allergens independently.",
          "Nothing in these terms limits non-waivable consumer rights under applicable law.",
        ],
      },
      {
        id: "changes-and-contact",
        title: "Changes and contact",
        paragraphs: [
          "We publish material updates with a revised effective date and version number, and request renewed acceptance when required.",
          "Questions about these Terms may be submitted through Contact & Support.",
        ],
      },
    ],
  },

  privacy: {
    route: "/privacy",
    title: "Privacy Policy",
    categoryLabel: "Legal & Policy",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    version: LEGAL_VERSION,
    summary:
      "How RecipeShare collects, uses, shares, and protects your account, recipe, and support data.",
    statusNote:
      "Proposed draft policy describing implemented storage and API practices. Review applicable DPDP, GDPR, or local privacy rules with counsel before production launch.",
    sections: [
      {
        id: "information-collected",
        title: "Information collected",
        paragraphs: [
          "We collect account credentials and profile fields you provide (email address, username, display name, bio, avatar, dietary preferences), along with recipes, ingredients, cooking steps, images, comments, follows, saved recipes, support tickets, and security logs.",
          "Optional analytics or preference storage is controlled through Cookie Settings.",
        ],
      },
      {
        id: "how-information-is-used",
        title: "How information is used",
        paragraphs: [
          "We process your data to authenticate sessions, host and display published recipes, personalize discovery, prevent abuse or fraud, moderate reported content, and respond to support or privacy inquiries.",
        ],
      },
      {
        id: "visibility-and-sharing",
        title: "Visibility and sharing",
        paragraphs: [
          "Published recipes, public comments, and creator profiles are visible to visitors and other members. Draft recipes and private email addresses are not displayed publicly.",
          "Trusted infrastructure providers (such as authentication, database, and media storage services configured for RecipeShare) process information strictly to operate the platform.",
        ],
      },
      {
        id: "retention-and-rights",
        title: "Retention and your rights",
        paragraphs: [
          "We retain active account and recipe records while your account remains open, and retain moderation audit trails or legal records where required for safety and compliance.",
          "Depending on your location, you may request access to, export of, correction of, or deletion of your personal data, or withdraw optional consent via Cookie Settings or our Privacy Request support workflow.",
        ],
      },
      {
        id: "children-and-security",
        title: "Children and security",
        paragraphs: [
          "RecipeShare is not intended for children below the applicable legal minimum age without parental consent where required.",
          "We apply industry-standard transport encryption, token verification, and role-based access checks, though no online system can guarantee absolute security.",
        ],
      },
      {
        id: "privacy-contact",
        title: "Privacy & grievance contact",
        paragraphs: [
          "You can submit privacy access, correction, export, or deletion requests directly through Contact & Support using the Privacy category and track your ticket reference code.",
        ],
      },
    ],
  },

  cookies: {
    route: "/cookies",
    title: "Cookie Policy",
    categoryLabel: "Legal & Policy",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    version: LEGAL_VERSION,
    summary:
      "Details on cookies and browser storage used for authentication, preferences, and consent management.",
    statusNote:
      "Documents only browser storage keys actually implemented in RecipeShare. No invented cookie names or undisclosed third-party trackers are used.",
    sections: [
      {
        id: "how-we-use-storage",
        title: "How we use cookies and local storage",
        paragraphs: [
          "RecipeShare uses browser storage (localStorage and sessionStorage) to keep authenticated sessions active, secure password recovery and OAuth flows, and remember your kitchen preferences.",
          "Essential storage operates strictly to deliver features you request (such as signing in). Optional preference storage can be accepted, rejected, or adjusted at any time.",
        ],
      },
      {
        id: "storage-inventory",
        title: "Active browser storage inventory",
        paragraphs: [
          "Below is the complete list of storage items currently used by the RecipeShare web application.",
        ],
      },
      {
        id: "managing-preferences",
        title: "Managing and withdrawing consent",
        paragraphs: [
          "You can accept optional storage, reject optional storage, or customize individual categories below or via the Cookie Settings control in the footer at any time.",
          "Your choice and consent version are recorded locally so both anonymous visitors and signed-in users keep consistent settings.",
        ],
      },
    ],
  },

  "community-guidelines": {
    route: "/community-guidelines",
    title: "Community Guidelines",
    categoryLabel: "Trust & Safety",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    version: LEGAL_VERSION,
    summary:
      "Standards for respectful collaboration, honest recipe attribution, and safe home-cooking content.",
    statusNote:
      "Applies to all recipes, remixes, comments, profiles, and cook notes shared on RecipeShare.",
    sections: [
      {
        id: "respect-and-originality",
        title: "Share original work & credit inspirations",
        paragraphs: [
          "Publish recipes written in your own words with photos you own or have permission to upload. When remixing or adapting another cook's dish, credit the source clearly.",
          "Disclose sponsorships, brand partnerships, or affiliate relationships transparently.",
        ],
      },
      {
        id: "prohibited-content",
        title: "Prohibited behavior & unsafe content",
        paragraphs: [
          "Do not post harassment, hate speech, spam, impersonation, stolen photography, or private personal information (doxxing).",
          "Do not publish dangerously misleading cooking instructions, unverified medical cure claims, or hidden allergen risks.",
          "Label material AI-generated imagery or recipe text clearly where applicable.",
        ],
      },
      {
        id: "reporting-and-enforcement",
        title: "Reporting & moderation enforcement",
        paragraphs: [
          "Any community member can report a recipe, comment, or profile using the Report button or via Contact & Support. Reporter identities remain private from reported users.",
          "Moderators review reports in context and record audit logs for every action, which may include warnings, hiding/removing content, or suspending repeat-offending accounts. Affected creators may submit an appeal via Support.",
        ],
      },
    ],
  },

  copyright: {
    route: "/copyright",
    title: "Copyright Policy",
    categoryLabel: "Legal & Policy",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    version: LEGAL_VERSION,
    summary:
      "How creators protect original recipes and photos, and how to submit a rights complaint or dispute.",
    statusNote:
      "Proposed copyright notice-and-review workflow; jurisdiction-specific statutory notices should be confirmed with legal counsel.",
    sections: [
      {
        id: "respecting-ip",
        title: "Respecting intellectual property",
        paragraphs: [
          "Upload only photographs, headnotes, and instructional text that you created or have explicit authorization to distribute. Attributing a creator by name does not replace permission to republish their copyrighted photo or article verbatim.",
          "While factual lists of ingredients may vary in copyrightability across jurisdictions, expressive descriptions, step-by-step prose, and food photography are protected works.",
        ],
      },
      {
        id: "submitting-a-claim",
        title: "Submitting a rights complaint",
        paragraphs: [
          "If you believe content on RecipeShare infringes your copyright, submit a confidential complaint through Contact & Support using the Copyright category.",
          "Please include: (1) claimant name and private contact email, (2) clear identification of the protected original work, (3) exact disputed RecipeShare URL(s), (4) an explanation of your rights, and (5) a good-faith statement of accuracy.",
        ],
      },
      {
        id: "review-and-counter-notice",
        title: "Review, confidentiality & counter-notices",
        paragraphs: [
          "Complaint evidence and personal contact details are restricted to authorized reviewers and kept off public pages. Validated claims result in content restriction and an audit trail record.",
          "Affected creators are notified when content is removed and may submit a dispute or counter-notice via Support. Repeat infringement may lead to permanent account termination.",
        ],
      },
    ],
  },

  disclaimer: {
    route: "/disclaimer",
    title: "Food Safety Disclaimer",
    categoryLabel: "Safety & Health",
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    version: LEGAL_VERSION,
    summary:
      "Important safety guidance regarding community-contributed recipes, allergens, and nutrition estimates.",
    statusNote:
      "RecipeShare is a community recipe platform and does not provide medical, nutritional, or food-inspection advice.",
    sections: [
      {
        id: "community-contributions",
        title: "Community-contributed recipes",
        paragraphs: [
          "Recipes on RecipeShare are contributed by community members and are not individually kitchen-tested or verified by RecipeShare.",
          "Always follow safe food hygiene, cross-contamination prevention, refrigeration, and internal cooking temperature guidance from qualified food safety authorities.",
        ],
      },
      {
        id: "allergens-and-dietary-tags",
        title: "Allergens & dietary labels",
        paragraphs: [
          "Dietary tags (such as Vegan, Gluten-Free, or Dairy-Free) and allergen badges are self-reported by recipe authors and do not guarantee allergen safety.",
          "Always read packaged ingredient labels and guard against cross-contact if you or anyone you cook for has severe food allergies.",
        ],
      },
      {
        id: "nutrition-and-ai",
        title: "Nutrition estimates & medical disclaimer",
        paragraphs: [
          "Estimated nutrition facts and any AI-assisted suggestions (if enabled) are informational only and may contain inaccuracies. They are not medical or clinical dietary advice.",
          "Never rely on RecipeShare for emergency medical guidance. If you spot dangerously unsafe instructions, please report the recipe immediately.",
        ],
      },
    ],
  },
};

export const HELP_CATEGORIES = [
  {
    slug: "getting-started",
    title: "Getting Started",
    description: "Create your account, customize dietary filters, and find your next meal.",
  },
  {
    slug: "account-and-security",
    title: "Account & Security",
    description: "Sign in with Google or email, reset passwords, and manage your profile.",
  },
  {
    slug: "publishing-recipes",
    title: "Publishing Recipes",
    description: "Structure ingredients, add cooking timers, save drafts, and edit dishes.",
  },
  {
    slug: "discovering-and-saving",
    title: "Discovering & Saving",
    description: "Filter by cuisine or cook time, save favorites, and use Cook Mode.",
  },
  {
    slug: "community-and-reporting",
    title: "Community & Reporting",
    description: "Follow home cooks, leave helpful reviews, and report unsafe content.",
  },
  {
    slug: "privacy-and-safety",
    title: "Privacy & Safety",
    description: "Understand allergens, cookie preferences, copyright, and data requests.",
  },
];

export const HELP_ARTICLES = [
  {
    category: "getting-started",
    slug: "creating-your-recipeshare-account",
    title: "Creating your RecipeShare account",
    updatedAt: "December 3, 2026",
    summary: "How to register with email or Google, verify your inbox, and pick a unique handle.",
    sections: [
      {
        heading: "Register with email or Google",
        body: "Select Join for Free from the top header (or visit /register). You can sign up with Google or enter your full name, a unique 3–30 character username, email address, and a strong password.",
      },
      {
        heading: "Verify your email & complete onboarding",
        body: "If email verification is required, open the link sent to your inbox. Google OAuth users with missing profile details are guided through /onboarding to choose a unique @handle and confirm Terms & Privacy acceptance.",
      },
    ],
  },
  {
    category: "getting-started",
    slug: "using-cooking-mode-and-scaling",
    title: "Using Cook Mode & serving scaling",
    updatedAt: "December 3, 2026",
    summary: "Step-by-step distraction-free cooking with built-in timers and unit conversion.",
    sections: [
      {
        heading: "Scale servings & toggle Metric / US units",
        body: "On any recipe page, adjust the servings multiplier to scale ingredient quantities automatically, and switch between Metric and US measurements before heading to the stove.",
      },
      {
        heading: "Launch hands-free Cook Mode",
        body: "Select Start Cook Mode on a recipe detail page to open focused step-by-step instructions with one-tap timers and keyboard navigation.",
      },
    ],
  },
  {
    category: "account-and-security",
    slug: "resetting-a-forgotten-password",
    title: "Resetting a forgotten password",
    updatedAt: "December 3, 2026",
    summary: "Recover your account securely if you cannot remember your password.",
    sections: [
      {
        heading: "Request a recovery link",
        body: "Visit /forgot-password and enter your registered email. If an account exists, we send a single-use recovery link. You can resend after the 60-second cooldown if needed.",
      },
      {
        heading: "Choose a strong new password",
        body: "Opening the emailed link verifies your recovery session and directs you to /reset-password. After saving a new password (8+ characters, avoiding common passwords), prior sessions are revoked and you can sign in fresh.",
      },
    ],
  },
  {
    category: "account-and-security",
    slug: "updating-profile-and-account-settings",
    title: "Updating profile & account settings",
    updatedAt: "December 3, 2026",
    summary: "Edit your display name, bio, avatar, and default dietary preferences.",
    sections: [
      {
        heading: "Manage profile details",
        body: "Once signed in, open the top-right profile menu and select Settings (/settings) to update your display name, bio, dietary profile, and avatar.",
      },
    ],
  },
  {
    category: "publishing-recipes",
    slug: "how-to-publish-or-save-a-draft-recipe",
    title: "Publishing a recipe or saving a draft",
    updatedAt: "December 3, 2026",
    summary: "Create structured recipes with grouped ingredients, timed steps, and cover images.",
    sections: [
      {
        heading: "Open Create Recipe",
        body: "Select Create Recipe (/recipes/create) from the authenticated header or mobile bottom bar. Add a title, cuisine, course, prep/cook times, ingredients, and step-by-step instructions.",
      },
      {
        heading: "Save drafts privately or publish",
        body: "Save work-in-progress recipes as drafts anytime under My Profile → Draft Recipes, or publish directly for the RecipeShare community to discover.",
      },
    ],
  },
  {
    category: "publishing-recipes",
    slug: "editing-or-deleting-your-recipes",
    title: "Editing or deleting your published recipes",
    updatedAt: "December 3, 2026",
    summary: "Keep your published dishes up to date or remove recipes you no longer wish to share.",
    sections: [
      {
        heading: "Edit or remove from your profile",
        body: "Open My Recipes from the profile dropdown (/u/<your_handle>), open the recipe you authored, and choose Edit or Delete.",
      },
    ],
  },
  {
    category: "discovering-and-saving",
    slug: "filtering-recipes-by-time-diet-and-cuisine",
    title: "Filtering recipes by time, diet & cuisine",
    updatedAt: "December 3, 2026",
    summary: "Use Explore and global search to pinpoint recipes matching what is in your pantry.",
    sections: [
      {
        heading: "Combine filters on Explore",
        body: "Visit /explore or use the top search bar (/search) to filter by total cooking time, course, cuisine, difficulty, dietary tags, and excluded allergens.",
      },
    ],
  },
  {
    category: "discovering-and-saving",
    slug: "bookmarking-and-organizing-saved-recipes",
    title: "Saving recipes to your library",
    updatedAt: "December 3, 2026",
    summary: "Bookmark recipes while browsing and access them quickly under Saved Recipes.",
    sections: [
      {
        heading: "Find everything under Saved Recipes",
        body: "Click the bookmark icon on any recipe card or recipe page while signed in. View all bookmarked recipes and collections anytime at /saved.",
      },
    ],
  },
  {
    category: "community-and-reporting",
    slug: "reporting-unsafe-or-policy-violating-content",
    title: "Reporting unsafe or policy-violating content",
    updatedAt: "December 3, 2026",
    summary: "Flag spam, copyright concerns, harassment, or unsafe cooking instructions confidentially.",
    sections: [
      {
        heading: "Report directly or via Support",
        body: "Use the Report action on a recipe or comment while signed in, or submit details through Contact & Support (/support?category=report). Reporter identities are kept private from reported users.",
      },
    ],
  },
  {
    category: "privacy-and-safety",
    slug: "managing-cookies-privacy-requests-and-allergens",
    title: "Managing cookies, privacy requests & food safety",
    updatedAt: "December 3, 2026",
    summary: "Control browser storage preferences, request data export/deletion, and check safety notes.",
    sections: [
      {
        heading: "Cookie controls & privacy tickets",
        body: "Adjust optional preferences anytime on /cookies (or Cookie Settings in the footer). To request a data export, correction, or account deletion, submit a Privacy ticket on /support?category=privacy.",
      },
      {
        heading: "Allergen & food safety reminder",
        body: "Always verify ingredient labels and safe cooking temperatures independently — see our Food Safety Disclaimer (/disclaimer) for details.",
      },
    ],
  },
];

export const FAQ_CATEGORIES = [
  "All",
  "Account",
  "Recipes",
  "Safety & Moderation",
  "Privacy & Legal",
];

export const FAQ_ITEMS = [
  {
    id: "is-recipeshare-free",
    category: "Account",
    question: "Is RecipeShare free?",
    answer:
      "Yes. Discovering recipes, saving favorites, following food creators, and publishing your own recipes are free on RecipeShare.",
    helpHref: "/help/getting-started/creating-your-recipeshare-account",
  },
  {
    id: "how-to-create-account",
    category: "Account",
    question: "How do I create an account?",
    answer:
      "Select Join for Free from the header (or visit /register), sign up with Google or email, and verify your email address if prompted.",
    helpHref: "/help/getting-started/creating-your-recipeshare-account",
  },
  {
    id: "how-to-publish-recipe",
    category: "Recipes",
    question: "How do I publish a recipe?",
    answer:
      "Sign in, select Create Recipe (/recipes/create), fill in ingredients, cooking steps, and photos, then save as a private draft or publish to the community.",
    helpHref: "/help/publishing-recipes/how-to-publish-or-save-a-draft-recipe",
  },
  {
    id: "edit-or-delete-recipe",
    category: "Recipes",
    question: "Can I edit or delete my recipe?",
    answer:
      "Yes. Open My Recipes from your profile menu, click into the recipe you created, and select Edit or Delete.",
    helpHref: "/help/publishing-recipes/editing-or-deleting-your-recipes",
  },
  {
    id: "how-to-save-recipes",
    category: "Recipes",
    question: "How do I save recipes?",
    answer:
      "Select the bookmark icon on any recipe card or detail page while signed in. Your saved dishes appear under Saved Recipes (/saved).",
    helpHref: "/help/discovering-and-saving/bookmarking-and-organizing-saved-recipes",
  },
  {
    id: "how-to-reset-password",
    category: "Account",
    question: "How do I reset my password?",
    answer:
      "Click Forgot password? on the login page (/forgot-password), enter your email address, and follow the recovery link sent to your inbox.",
    helpHref: "/help/account-and-security/resetting-a-forgotten-password",
  },
  {
    id: "how-to-report-content",
    category: "Safety & Moderation",
    question: "How do I report content?",
    answer:
      "Use the Report button on a recipe, comment, or profile, or submit a Report ticket on Contact & Support (/support?category=report). Your identity as a reporter is kept private.",
    helpHref: "/help/community-and-reporting/reporting-unsafe-or-policy-violating-content",
  },
  {
    id: "can-i-delete-account",
    category: "Privacy & Legal",
    question: "Can I delete my account?",
    answer:
      "Yes. You can submit an account deletion or data request through Contact & Support (/support?category=privacy). Any legal or moderation retention exceptions will be explained during processing.",
    helpHref: "/privacy",
  },
  {
    id: "copyright-complaint",
    category: "Privacy & Legal",
    question: "How do I submit a copyright complaint?",
    answer:
      "Review our Copyright Policy (/copyright) and submit a confidential rights claim at /support?category=copyright with the disputed URL(s) and identification of your original work.",
    helpHref: "/copyright",
  },
];
