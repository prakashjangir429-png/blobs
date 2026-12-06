type AutomationService = {
  slug: string;
  name: string;
  title: string;
  description: string;
  lead: string;
  details: { title: string; text: string }[];
  steps: string[];
  faqs: { question: string; answer: string }[];
  cta: string;
};

export const automationServices: AutomationService[] = [
  {
    slug: "agentic-ai",
    name: "Agentic AI Development",
    title: "Agentic AI Development Services | Digitonix",
    description: "Build task-focused AI agents with approved tools, permission limits, human approvals and a record of what each run did.",
    lead: "A chatbot can tell a support team how to handle a request. An AI agent can also gather the relevant records, draft the next step and hand it to the right person. We design the agent around what it can read, what it can do and what it must leave for a person to decide.",
    details: [
      { title: "Agents for support and operations", text: "Start with a repeatable task such as sorting support requests, finding missing order details or assigning a review. The agent can use approved tools and ask for help when the record is incomplete or the request falls outside its scope." },
      { title: "Human approval for important actions", text: "Let the agent prepare a response or recommend a change. Keep refunds, account changes and other consequential actions behind a review step, and give reviewers enough context to make the decision." },
      { title: "Run history and evaluation", text: "Record the steps the agent took, the tools it used and the approvals it requested. Use realistic scenarios to test both successful runs and cases where the agent should stop." },
    ],
    steps: ["Walk through one real task and agree on its boundaries, required approvals and measures of success.", "Build a test agent with restricted access and try it against typical, ambiguous and out-of-scope requests.", "Pilot with a small team, review where the agent escalates and document who can change its permissions."],
    faqs: [
      { question: "How is agentic AI different from workflow automation?", answer: "Workflow automation follows defined rules. An AI agent can select an approved step based on context, which can help when inputs vary. A single process can combine both approaches." },
      { question: "Can the AI agent run without human review?", answer: "Low-risk steps can be configured to run automatically. For actions with financial, access or customer impact, we can retain an approval step and test that the agent cannot skip it." },
    ],
    cta: "Tell us one task your team repeats, the tools it uses and the decision you still want a person to make.",
  },
  {
    slug: "artificial-intelligence",
    name: "AI Development",
    title: "Custom AI Development Services | Digitonix",
    description: "Develop and integrate AI features for business software, including knowledge search, document classification and assisted drafting.",
    lead: "Not every AI project needs an agent. Sometimes the useful change is a better search box or a feature that turns a long document into a shortlist for review. Digitonix develops AI features around a defined product or business need, with tests for when the feature works and when it should hand off to a person.",
    details: [
      { title: "AI features in your existing software", text: "Add classification, summaries or assisted drafting to an internal tool or customer application. Decide which inputs the feature can use and how users can check or correct the result." },
      { title: "Search across approved knowledge", text: "Make it easier for an employee to find answers in policies or product documentation. Where practical, show the source and tell users when there isn't enough evidence to answer." },
      { title: "Model selection and evaluation", text: "Compare approaches using examples from your own work. Test quality, response times and operating cost before choosing what to launch, and record the limitations that matter to your team." },
    ],
    steps: ["Define the user problem and agree on examples that show an acceptable answer, an unacceptable answer and a case that should be escalated.", "Build a narrow prototype using approved data. Run the same tests across options and review where the feature falls short.", "Integrate with your application, define who owns the evaluation set and plan how feedback will be used after launch."],
    faqs: [
      { question: "Do we need to train our own AI model?", answer: "Not necessarily. Depending on the task, an existing model, a search system or a rules-based method may already be enough. We compare options against the same examples before choosing." },
      { question: "Can we add AI to software we already use?", answer: "Often yes, if the software provides the access or integration points needed for the feature. We check data permissions, interfaces and operational constraints before recommending an approach." },
    ],
    cta: "Share the feature you want to build and one example of the input and result you expect.",
  },
  {
    slug: "workflow-automation",
    name: "Workflow Automation",
    title: "Business Workflow Automation Services | Digitonix",
    description: "Connect business systems and automate routing, reminders, approvals and reporting while keeping exceptions visible.",
    lead: "An enquiry comes in, someone copies it into the CRM, and someone else asks who should follow it up. Workflow automation can remove those handoffs without removing the people who make decisions. We start with a process you can describe and check from beginning to end.",
    details: [
      { title: "Lead routing and follow-up", text: "Move form submissions into your CRM, match them to the right team and flag records that need a manual check instead of creating duplicates." },
      { title: "Approvals and reminders", text: "Route purchases, forms or project requests to a named approver. Keep a visible record of what was approved, by whom and when." },
      { title: "Reporting and exception handling", text: "Collect agreed fields from your systems, check for incomplete data and send a useful report. Build a retry path and give someone ownership of exceptions." },
    ],
    steps: ["Map the trigger, normal steps, exceptions and decision owners with someone who currently does the work.", "Connect the systems using approved access, test with sample records and confirm how duplicates and failures are handled.", "Release for a small group and hand over a runbook showing what to do when a step fails."],
    faqs: [
      { question: "Do all workflows need AI?", answer: "No. Rules are usually easier to check for tasks such as routing a form or notifying an approver. AI can help with variable input, such as interpreting a free-text request, where the extra complexity is justified." },
      { question: "What if a connected system goes offline?", answer: "We design for the failure modes of your tools. Depending on the integration, a step can retry, hold a record for review or notify the owner rather than silently dropping it." },
    ],
    cta: "Send us one workflow people still run by hand and tell us what happens when it goes wrong.",
  },
  {
    slug: "seo-automation",
    name: "SEO Automation",
    title: "SEO Automation Services & Reporting | Digitonix",
    description: "Automate recurring SEO checks and reporting, including redirects, metadata, sitemap coverage and Search Console trends.",
    lead: "You don't need a spreadsheet rebuilt every Monday to find a broken redirect or a missing page title. SEO automation makes repeatable checks easier to run and turns the results into a list your team can review. It does not replace editorial judgment or promise higher rankings.",
    details: [
      { title: "Technical SEO monitoring", text: "Check agreed URLs for status codes, redirect chains, canonical changes, missing titles or unexpected noindex tags. Prioritize affected pages instead of emailing the entire audit every time." },
      { title: "Sitemap and release checks", text: "Compare published URLs against the sitemap and flag unexpected changes after a release. Keep a history of what changed so a team can trace a problem back to an update." },
      { title: "Search performance reporting", text: "Where you grant access, summarize trends from sources such as Search Console. Set clear reporting periods and thresholds so ordinary day-to-day movement doesn't create noise." },
    ],
    steps: ["Choose the site sections, metrics and changes that are worth alerting on.", "Test the checks against a known state and label which results need action, investigation or no response.", "Set an agreed schedule and assign ownership of each alert. Keep a reviewer in charge of content and SEO decisions."],
    faqs: [
      { question: "Will SEO automation guarantee better rankings?", answer: "No. These workflows help a team spot issues and track search performance. Rankings depend on many factors and cannot be guaranteed." },
      { question: "Can the workflow publish SEO changes by itself?", answer: "It can prepare a recommendation or draft, but we recommend routing changes to titles, redirects and indexability settings to a reviewer before they are published." },
    ],
    cta: "Tell us which SEO checks you repeat today and which site change you'd want to know about first.",
  },
  {
    slug: "document-processing-automation",
    name: "Document Processing Automation",
    title: "Document Processing Automation Services | Digitonix",
    description: "Extract and validate fields from business documents, route exceptions for review and send approved data to your systems.",
    lead: "A supplier sends an invoice as a PDF. Someone opens it, types the details into another system and checks it against the purchase order. Document processing automation can take over the copying while leaving discrepancies and approvals with the people responsible.",
    details: [
      { title: "Document intake and classification", text: "Collect documents from approved sources and identify the type before sending a file to the right extraction template or review queue." },
      { title: "Field extraction and validation", text: "Use extraction methods suited to the file, including OCR for scans where appropriate. Check required fields and business rules. Send low-confidence or inconsistent values to a reviewer with the source document attached." },
      { title: "Approved data handoff", text: "Pass approved records to your business system or reporting workflow. Keep the original file, extracted fields and corrections linked according to your retention rules." },
    ],
    steps: ["Collect representative document formats and list required fields, checks and access rules.", "Test extraction against examples, including hard-to-read scans and missing data. Agree when review is required.", "Connect the approved output to your systems and agree who handles exceptions and audits."],
    faqs: [
      { question: "Can you process scanned PDFs and photographs?", answer: "Often yes, using OCR where it fits. Results depend on image quality, layout and language, so we test your samples and agree when a person needs to verify the output." },
      { question: "Will the system approve payments automatically?", answer: "Extracting invoice fields doesn't approve a payment. You can keep payment approval in your existing process and use automation only to prepare a record for review." },
    ],
    cta: "Share a redacted sample and list the fields your team needs to enter by hand.",
  },
];

export const getAutomationService = (slug: string) =>
  automationServices.find((service) => service.slug === slug);
