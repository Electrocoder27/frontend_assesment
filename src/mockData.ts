export interface Document {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'doc' | 'txt' | 'link' | 'csv';
  status: 'parsing' | 'ready' | 'error';
  pagesCount?: number;
  uploadedAt: string;
  sourceUrl?: string;
}

export interface Citation {
  documentId: string;
  documentName: string;
  page?: number;
  snippet: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  citations?: Citation[];
  modelUsed?: string;
  isStreaming?: boolean;
}

export const INITIAL_DOCUMENTS: Document[] = [
  {
    id: 'doc-1',
    name: 'Q2_Financial_Statement.pdf',
    size: '2.4 MB',
    type: 'pdf',
    status: 'ready',
    pagesCount: 14,
    uploadedAt: '10 mins ago',
  },
  {
    id: 'doc-2',
    name: 'product_specs_v3.docx',
    size: '840 KB',
    type: 'doc',
    status: 'ready',
    pagesCount: 8,
    uploadedAt: '15 mins ago',
  },
  {
    id: 'doc-3',
    name: 'https://docs.api-reference.io/v1/auth',
    size: '12 KB',
    type: 'link',
    status: 'ready',
    uploadedAt: '1 hour ago',
    sourceUrl: 'https://docs.api-reference.io/v1/auth',
  },
  {
    id: 'doc-4',
    name: 'user_feedback_survey.csv',
    size: '1.2 MB',
    type: 'csv',
    status: 'ready',
    pagesCount: 1,
    uploadedAt: 'Yesterday',
  },
];

// Helper database of knowledge matching keywords to simulated answers & citations
interface KnowledgeItem {
  keywords: string[];
  answer: string;
  citations: Citation[];
}

const KNOWLEDGE_BASE: KnowledgeItem[] = [
  {
    keywords: ['financial', 'revenue', 'profit', 'q2', 'growth', 'sales', 'money', 'earnings'],
    answer: `Based on the financial files, our key Q2 financial highlights are:

* **Total Revenue**: $4.82M, representing a **14% increase** quarter-over-quarter (QoQ). [Doc 1, p. 3]
* **Operating Margin**: 22.4%, up by 120 basis points, driven primarily by lower infrastructure overhead. [Doc 1, p. 5]
* **Net Profit**: $1.08M, exceeding the board's guidance range of $950K - $1.05M. [Doc 1, p. 4]
* **Customer Acquisition Cost (CAC)**: Dropped by 8% to $145, showing better efficiency in targeted digital channels. [Doc 4, p. 1]

The cash runway is projected to be **18 months** at the current burn rate, which is well within our safety margins. [Doc 1, p. 9]`,
    citations: [
      {
        documentId: 'doc-1',
        documentName: 'Q2_Financial_Statement.pdf',
        page: 3,
        snippet: 'Revenue for Q2 stood at $4,821,300, showing a 14.2% growth compared to Q1 ($4,221,000) and beating our estimate by 3.5%.',
      },
      {
        documentId: 'doc-1',
        documentName: 'Q2_Financial_Statement.pdf',
        page: 5,
        snippet: 'Operating expenses were optimized, leading to an operating margin of 22.4%, a substantial improvement of 120bps QoQ.',
      },
      {
        documentId: 'doc-1',
        documentName: 'Q2_Financial_Statement.pdf',
        page: 4,
        snippet: 'Net profit reached $1,082,000 against our maximum forecast of $1,050,000.',
      },
      {
        documentId: 'doc-1',
        documentName: 'Q2_Financial_Statement.pdf',
        page: 9,
        snippet: 'With $8.6M cash on hand and a net burn rate of $470k/month, cash runway remains secure for approximately 18.2 months.',
      },
      {
        documentId: 'doc-4',
        documentName: 'user_feedback_survey.csv',
        page: 1,
        snippet: 'Row 45: CAC analysis indicates blended acquisition cost is down to $145.20 from $157.90 in Q1.',
      },
    ],
  },
  {
    keywords: ['api', 'auth', 'endpoint', 'token', 'header', 'integration', 'developer'],
    answer: `According to the API documentation, the service utilizes **Bearer Token Authentication** for all requests. Let's break down the details:

1. **Authentication Endpoint**: Send a \`POST\` request to \`https://api-reference.io/v1/auth/token\` with your credentials. [Doc 3]
2. **Required Header**: All API calls must include the authorization header:
   \`\`\`http
   Authorization: Bearer <your_access_token>
   \`\`\` [Doc 3]
3. **Token Lifespan**: Access tokens are valid for **3600 seconds** (1 hour). After expiration, you must call the auth endpoint with a refresh token. [Doc 3]
4. **Rate Limits**: Requests are limited to **1,000 calls per minute** per workspace key. Exceeding this triggers a \`429 Too Many Requests\` error. [Doc 3]`,
    citations: [
      {
        documentId: 'doc-3',
        documentName: 'https://docs.api-reference.io/v1/auth',
        snippet: 'Endpoints are secured via OAuth2. Post credentials to /v1/auth/token to receive a bearer token response.',
      },
      {
        documentId: 'doc-3',
        documentName: 'https://docs.api-reference.io/v1/auth',
        snippet: 'Every subsequent request must present this token in the header. Syntax: Authorization: Bearer {token}.',
      },
      {
        documentId: 'doc-3',
        documentName: 'https://docs.api-reference.io/v1/auth',
        snippet: 'The expires_in parameter in the response returns 3600 (seconds). Re-authentication or refresh is needed after this window.',
      },
      {
        documentId: 'doc-3',
        documentName: 'https://docs.api-reference.io/v1/auth',
        snippet: 'Standard API rate limit: 1000 requests/minute. Tier upgrades are available upon request.',
      },
    ],
  },
  {
    keywords: ['product', 'spec', 'design', 'roadmap', 'timeline', 'launch', 'features', 'version', 'mvp'],
    answer: `The product specification document outlines the **v3 Product Roadmap** and MVP scope:

* **Core MVP Scope**: The launch focuses on a multi-tenant workspace dashboard, advanced full-text searching, and collaborative annotation tools. [Doc 2, p. 2]
* **Target Launch Date**: The Beta release is scheduled for **October 15, 2026**, followed by the General Availability release on **December 1, 2026**. [Doc 2, p. 4]
* **Design Philosophy**: We are transitioning to a **glassmorphic, dark-mode-first dashboard layout** to reduce eye fatigue and follow modern visual aesthetics. [Doc 2, p. 1]
* **User Feedback integration**: Early feedback metrics show that **82% of users** requested simpler document grouping. [Doc 4, p. 1]

The immediate next milestone is the integration of real-time presence indicators on October 1st. [Doc 2, p. 5]`,
    citations: [
      {
        documentId: 'doc-2',
        documentName: 'product_specs_v3.docx',
        page: 2,
        snippet: 'MVP scope is strictly bounded to: multi-tenancy support, fuzzy search over indexed PDFs, and inline sticky annotations.',
      },
      {
        documentId: 'doc-2',
        documentName: 'product_specs_v3.docx',
        page: 4,
        snippet: 'Timeline: Internal alpha by Aug 15. External Beta goes live on Oct 15, 2026. Official release candidate (v3.0.0 GA) target is Dec 1, 2026.',
      },
      {
        documentId: 'doc-2',
        documentName: 'product_specs_v3.docx',
        page: 1,
        snippet: 'Visual guidelines: Build using a modern dark theme default, employing high blur backdrops (backdrop-blur) and thin glowing border borders to capture premium styling.',
      },
      {
        documentId: 'doc-2',
        documentName: 'product_specs_v3.docx',
        page: 5,
        snippet: 'Milestone 4: Synchronous document presence indicator prototype due Oct 1, preceding the beta release.',
      },
      {
        documentId: 'doc-4',
        documentName: 'user_feedback_survey.csv',
        page: 1,
        snippet: 'Row 12: 82% of developers polled indicated document categorization is their highest priority friction point.',
      },
    ],
  },
  {
    keywords: ['feedback', 'user', 'survey', 'complaint', 'customer', 'request', 'like', 'satisfaction'],
    answer: `The user feedback spreadsheet gathers responses from **150 beta testers**. Here is what they are saying:

* **Major Complaints**: 34% of users complained about the slow document parsing speed, which is being addressed in our v3 spec. [Doc 4, p. 1]
* **High-Demand Feature**: Simplified document categorization is the most requested feature, with **82% user interest**. [Doc 4, p. 1]
* **User Acquisition**: Average customer acquisition cost (CAC) dropped from $157.90 in Q1 to **$145.20 in Q2**, showing an improvement in target marketing. [Doc 4, p. 1]
* **General Satisfaction**: 78% of polled users rated the Q&A accuracy as "Excellent" or "Good". [Doc 4, p. 1]`,
    citations: [
      {
        documentId: 'doc-4',
        documentName: 'user_feedback_survey.csv',
        page: 1,
        snippet: 'Row 3: Analysis of feedback - 34.2% of users cited parsing delays as a negative factor in onboarding.',
      },
      {
        documentId: 'doc-4',
        documentName: 'user_feedback_survey.csv',
        page: 1,
        snippet: 'Row 12: 82% of developers polled indicated document categorization is their highest priority friction point.',
      },
      {
        documentId: 'doc-4',
        documentName: 'user_feedback_survey.csv',
        page: 1,
        snippet: 'Row 45: CAC analysis indicates blended acquisition cost is down to $145.20 from $157.90 in Q1.',
      },
      {
        documentId: 'doc-4',
        documentName: 'user_feedback_survey.csv',
        page: 1,
        snippet: 'Row 88: System performance satisfaction survey results: Excellent (44%), Good (34%), Neutral (12%), Poor (10%).',
      },
    ],
  },
];

const DEFAULT_ANSWER = `I have analyzed the active documents, but I couldn't find specific details regarding your query. Here is a general summary of the documents in your workspace:

1. **Q2_Financial_Statement.pdf** contains financial data, revenue figures ($4.8M Q2), margins, and safety margins.
2. **product_specs_v3.docx** outlines the MVP roadmap, beta release on Oct 15, GA launch on Dec 1, and design systems.
3. **API Auth Document** explains Bearer token access on headers and rate limits.
4. **user_feedback_survey.csv** details user sentiment, feature requests, and CAC statistics ($145.20).

Please refine your query or ensure the relevant documents are active in the left sidebar!`;

export function simulateResponse(
  query: string,
  activeDocIds: string[],
  onChunk: (chunk: string) => void,
  onComplete: (citations: Citation[]) => void
) {
  const queryLower = query.toLowerCase();

  // 1. Determine which knowledge items apply based on query keywords
  const matchedItems: KnowledgeItem[] = [];
  
  if (activeDocIds.length > 0) {
    for (const item of KNOWLEDGE_BASE) {
      // Find if we match any keywords
      const hasKeyword = item.keywords.some((kw) => queryLower.includes(kw));
      if (hasKeyword) {
        // Filter citations to only include those from active documents
        const activeCitations = item.citations.filter((c) => activeDocIds.includes(c.documentId));
        if (activeCitations.length > 0) {
          // Re-write response if only subset of files is active
          matchedItems.push({
            keywords: item.keywords,
            answer: item.answer, // Keep standard answer for simulation
            citations: activeCitations,
          });
        }
      }
    }
  }

  let finalAnswer = '';
  let finalCitations: Citation[] = [];

  if (matchedItems.length > 0) {
    // Take the best match
    finalAnswer = matchedItems[0].answer;
    finalCitations = matchedItems[0].citations;

    // Filter citations markers in response text if document is not active
    // e.g. remove [Doc 4, p. 1] if doc-4 is inactive
    const inactiveDocNames = INITIAL_DOCUMENTS
      .filter((d) => !activeDocIds.includes(d.id))
      .map((d) => d.id === 'doc-1' ? 'Doc 1' : d.id === 'doc-2' ? 'Doc 2' : d.id === 'doc-3' ? 'Doc 3' : d.id === 'doc-4' ? 'Doc 4' : '');
    
    inactiveDocNames.forEach((name) => {
      if (!name) return;
      const regex = new RegExp(`\\s*\\[${name}[^\\]]*\\]`, 'g');
      finalAnswer = finalAnswer.replace(regex, '');
    });
  } else {
    // If no document is active or no matching keywords
    if (activeDocIds.length === 0) {
      finalAnswer = `It looks like you don't have any documents selected. Please toggle the checkboxes next to the documents in the sidebar so I can retrieve answers from them!`;
      finalCitations = [];
    } else {
      finalAnswer = DEFAULT_ANSWER;
      // Filter citations out of the DEFAULT_ANSWER if files are not selected
      const activeDocs = INITIAL_DOCUMENTS.filter((d) => activeDocIds.includes(d.id));
      finalCitations = activeDocs.map(d => ({
        documentId: d.id,
        documentName: d.name,
        snippet: `General summary of ${d.name} parsed in the active workspace.`
      }));
    }
  }

  // 2. Stream the response character by character / word by word
  let currentIndex = 0;
  const words = finalAnswer.split(' ');
  const interval = setInterval(() => {
    if (currentIndex < words.length) {
      const chunk = (currentIndex === 0 ? '' : ' ') + words[currentIndex];
      onChunk(chunk);
      currentIndex++;
    } else {
      clearInterval(interval);
      onComplete(finalCitations);
    }
  }, 40); // Fast word-by-word streaming

  // Return cancel function
  return () => clearInterval(interval);
}
