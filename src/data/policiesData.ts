import type { PolicyId } from '@/data/policyMeta';

export type { PolicyId };

export interface PolicySubgroup {
  label: string;
  bullets: readonly string[];
}

export interface PolicySection {
  heading: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  subgroups?: readonly PolicySubgroup[];
  afterParagraphs?: readonly string[];
  link?: { label: string; href: string };
}

export interface PolicyDocument {
  id: PolicyId;
  title: string;
  shortTitle: string;
  effectiveDate: string;
  summary: string;
  intro: readonly string[];
  sections: readonly PolicySection[];
}

export const POLICIES: readonly PolicyDocument[] = [
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    shortTitle: 'Privacy Policy',
    effectiveDate: '2 January 2027',
    summary: 'How SimplyCura Private Limited collects, uses, safeguards, and shares your data.',
    intro: [
      'SimplyCura Private Limited ("SimplyCura", "we", "our" or "us") respects your privacy and is committed to protecting the personal information you share with us through www.simplycura.com.',
      'This Privacy Policy explains what information we collect, how we use it, when we share it and the choices available to you.',
    ],
    sections: [
      {
        heading: '1. Information We Collect',
        paragraphs: ['Depending on how you interact with our website, we may collect:'],
        subgroups: [
          {
            label: 'Personal and contact information',
            bullets: ['Name', 'Email address', 'Mobile number', 'Billing and delivery address'],
          },
          {
            label: 'Order and transaction information',
            bullets: [
              'Products purchased',
              'Order history and order status',
              'Payment status and transaction references',
              'Return, replacement and refund information',
            ],
          },
          {
            label: 'Technical information',
            bullets: [
              'IP address',
              'Browser and device information',
              'Website usage information',
              'Cookies and similar technologies',
            ],
          },
        ],
        afterParagraphs: [
          'We do not intend to collect sensitive personal information unless it is necessary for a specific service and collected in accordance with applicable law.',
        ],
      },
      {
        heading: '2. How We Use Your Information',
        paragraphs: ['We may use your information to:'],
        bullets: [
          'Process and deliver orders.',
          'Confirm payments and manage transactions.',
          'Provide customer support.',
          'Handle cancellations, returns, replacements and refunds.',
          'Communicate order updates and service-related notifications.',
          'Improve our products, website and customer experience.',
          'Prevent fraud and unauthorised transactions.',
          'Meet legal, tax and regulatory obligations.',
          'Send promotional communications where legally permitted and appropriate consent has been obtained.',
        ],
      },
      {
        heading: '3. Sharing of Information',
        paragraphs: [
          'We may share relevant information with service providers who assist us in operating our business, including:',
        ],
        bullets: [
          'Payment gateway providers.',
          'Courier and logistics partners.',
          'Website hosting and technology providers.',
          'Customer support and communication platforms.',
          'Analytics and website performance providers.',
          'Professional advisers, auditors and legal authorities where required.',
        ],
        afterParagraphs: [
          'We share only information reasonably necessary for the relevant purpose, subject to applicable law and appropriate safeguards.',
          "SimplyCura does not sell customers' personal information to third parties.",
        ],
      },
      {
        heading: '4. Payments',
        paragraphs: [
          'Payments made through our website may be processed by third-party payment service providers.',
          "Payment information is handled in accordance with the relevant payment provider's security practices and policies. SimplyCura does not intend to store complete payment card details.",
        ],
      },
      {
        heading: '5. Cookies and Website Technologies',
        paragraphs: ['Our website may use cookies and similar technologies to:'],
        bullets: [
          'Maintain website functionality.',
          'Remember preferences.',
          'Understand website usage.',
          'Improve performance and user experience.',
          'Support analytics and marketing activities, where permitted.',
        ],
        afterParagraphs: [
          'You may manage cookies through your browser settings and any consent controls made available on our website. Disabling certain cookies may affect website functionality.',
        ],
      },
      {
        heading: '6. Data Retention',
        paragraphs: [
          'We retain personal information only for as long as reasonably necessary for the purposes for which it was collected, including order fulfilment, customer support, legal compliance, accounting, dispute resolution and fraud prevention.',
          'Where information is no longer required, we will take appropriate steps to delete or anonymise it, subject to applicable retention requirements.',
        ],
      },
      {
        heading: '7. Data Security',
        paragraphs: [
          'We use reasonable technical and organisational safeguards to protect personal information against unauthorised access, disclosure, alteration, loss or misuse.',
          'However, no method of electronic transmission or storage can be guaranteed to be completely secure.',
          'If a personal data breach occurs, we will take appropriate steps in accordance with applicable legal requirements.',
        ],
      },
      {
        heading: '8. Your Privacy Choices and Rights',
        paragraphs: ['Subject to applicable law, you may have rights to:'],
        bullets: [
          'Request access to personal information held about you.',
          'Request correction or updating of inaccurate information.',
          'Request deletion of personal information where legally permissible.',
          'Withdraw consent where processing is based on consent.',
          'Raise a grievance regarding the handling of your personal information.',
        ],
        afterParagraphs: ['To exercise these rights, contact us using the details below.'],
      },
      {
        heading: '9. Marketing Communications',
        paragraphs: [
          'We may send promotional emails, messages or other communications where permitted by law and where appropriate consent has been obtained.',
          'You may opt out of promotional communications at any time using the unsubscribe option or by contacting us.',
          'Service-related communications, such as order confirmations, delivery updates and refund notifications, may continue where necessary.',
        ],
      },
      {
        heading: "10. Children's Privacy",
        paragraphs: [
          'Our website is not intended to independently collect personal information from children in circumstances where parental consent is required.',
          "Where applicable law requires verifiable parental consent for processing a child's personal data, we will follow the relevant requirements.",
        ],
      },
      {
        heading: '11. Third-Party Websites',
        paragraphs: [
          'Our website may contain links to third-party websites or services. Their privacy practices are governed by their own policies. We encourage you to review those policies before sharing personal information with them.',
        ],
      },
      {
        heading: '12. Changes to This Policy',
        paragraphs: [
          'We may update this Privacy Policy from time to time. Any changes will be published on this page with an updated effective date.',
        ],
      },
      {
        heading: '13. Contact Us',
        paragraphs: [
          'For privacy-related questions, requests or grievances:',
          'SimplyCura Private Limited · Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST · Website: https://www.simplycura.com',
        ],
      },
    ],
  },
  {
    id: 'shipping-policy',
    title: 'Shipping & Delivery Policy',
    shortTitle: 'Shipping & Delivery',
    effectiveDate: '2 January 2027',
    summary: 'Orders across India processed in 1–3 business days with shipment tracking.',
    intro: [
      'At SimplyCura, we aim to ensure that every order reaches you safely and within the estimated delivery timeline.',
      'This policy explains how orders are processed, shipped and delivered.',
    ],
    sections: [
      {
        heading: '1. Order Processing',
        paragraphs: [
          'Orders are processed after successful order confirmation and payment verification, where applicable.',
          'Our standard order processing time is 1–3 business days, excluding Sundays and public holidays.',
          'During periods of high demand, promotional campaigns or operational disruptions, processing may take longer. We will make reasonable efforts to communicate significant delays.',
        ],
      },
      {
        heading: '2. Delivery Locations',
        paragraphs: [
          'We currently accept orders for delivery to serviceable locations within India.',
          'Delivery availability depends on the serviceability of the destination PIN code by our logistics partners.',
        ],
      },
      {
        heading: '3. Estimated Delivery Timeline',
        paragraphs: [
          'The estimated delivery timeline will be displayed during checkout or communicated through order updates.',
          'Delivery timelines may vary depending on:',
        ],
        bullets: [
          'Destination PIN code.',
          'Courier partner availability.',
          'Weather and transportation conditions.',
          'Public holidays and regional restrictions.',
          'Other circumstances beyond our reasonable control.',
        ],
      },
      {
        heading: '4. Shipping Charges',
        paragraphs: [
          'Applicable shipping charges, if any, will be displayed before the customer completes the purchase.',
          'Where free shipping or promotional delivery offers are available, their conditions will be communicated on the website.',
        ],
      },
      {
        heading: '5. Tracking Your Order',
        paragraphs: [
          'Where tracking is available, customers may receive a tracking link or shipment reference through email, SMS or other registered communication channels.',
          'Customers are encouraged to use the tracking information to monitor their shipment.',
        ],
      },
      {
        heading: '6. Incorrect Delivery Information',
        paragraphs: [
          "Customers are responsible for providing accurate delivery details, including the recipient's name, address, PIN code and contact number.",
          'If incorrect information is provided, delivery may be delayed or unsuccessful.',
          'Please contact our support team as soon as possible if you identify an error in your delivery details.',
        ],
      },
      {
        heading: '7. Failed Delivery Attempts',
        paragraphs: [
          'If a courier partner is unable to deliver an order due to an incorrect address, recipient unavailability or other delivery-related circumstances, additional delivery attempts or return-to-origin procedures may apply.',
          'Any applicable additional charges will be handled in accordance with applicable law and disclosed terms.',
        ],
      },
      {
        heading: '8. Damaged or Missing Shipments',
        paragraphs: [
          'If your shipment arrives visibly damaged, tampered with or incomplete, please contact us promptly.',
          'Where possible, retain the original packaging and provide photographs or other relevant evidence to help us investigate.',
          'This does not restrict any statutory rights available to you.',
        ],
      },
      {
        heading: '9. Delivery Delays',
        paragraphs: [
          'Although we make reasonable efforts to deliver within the estimated timeline, delays may occur due to logistics disruptions, weather conditions, public restrictions or other unforeseen events.',
          'If your order is significantly delayed, please contact us for assistance.',
          'Nothing in this policy removes any consumer remedies available under applicable law.',
        ],
      },
      {
        heading: '10. Contact Us',
        paragraphs: [
          'Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
  {
    id: 'cancellation-policy',
    title: 'Cancellation Policy',
    shortTitle: 'Cancellation',
    effectiveDate: '2 January 2027',
    summary: 'How to cancel an order before dispatch and how cancelled order refunds work.',
    intro: [
      'This policy explains how customers can request cancellation of orders placed through www.simplycura.com.',
    ],
    sections: [
      {
        heading: '1. Cancellation Before Dispatch',
        paragraphs: [
          'Customers may request cancellation of an order before it has been dispatched.',
          'To request cancellation, contact us using your registered email address or mobile number and provide your order number.',
          'We will make reasonable efforts to stop processing or dispatch, where operationally possible.',
        ],
      },
      {
        heading: '2. Orders Already Dispatched',
        paragraphs: [
          'Once an order has been dispatched, cancellation may no longer be possible.',
          'In such cases, customers may need to follow the applicable Return & Replacement Policy, subject to product eligibility and applicable law.',
        ],
      },
      {
        heading: '3. Cancellation by SimplyCura',
        paragraphs: ['SimplyCura may cancel an order in circumstances such as:'],
        bullets: [
          'Product unavailability.',
          'Incorrect pricing or technical errors.',
          'Suspected fraudulent transactions.',
          'Incomplete or inaccurate order information.',
          'Inability to fulfil delivery.',
          'Other legitimate circumstances permitted by law.',
        ],
        afterParagraphs: [
          'If payment has already been received, the applicable refund will be initiated in accordance with our Refund Policy.',
        ],
      },
      {
        heading: '4. Refund for Cancelled Orders',
        paragraphs: [
          'Where a cancellation is accepted and payment has been collected, the eligible amount will be refunded through the applicable payment method or another permitted method.',
          'Refund processing timelines are explained in our Refund Policy.',
        ],
      },
      {
        heading: '5. Contact Us',
        paragraphs: [
          'Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
  {
    id: 'return-policy',
    title: 'Return & Replacement Policy',
    shortTitle: 'Return & Replacement',
    effectiveDate: '2 January 2027',
    summary: 'Eligibility for damaged, defective, or incorrect items and product return rules.',
    intro: [
      'At SimplyCura, we want customers to receive products that match the descriptions and specifications provided on our website.',
      'This policy explains when a product may be eligible for return or replacement.',
    ],
    sections: [
      {
        heading: '1. Product-Specific Return Eligibility',
        paragraphs: [
          'Return and replacement eligibility may vary depending on the product.',
          'The applicable return window, eligibility conditions and exclusions will be displayed on the relevant product page or communicated before purchase.',
          'Customers should review these conditions before placing an order.',
        ],
      },
      {
        heading: '2. Eligible Reasons for Return or Replacement',
        paragraphs: [
          'Subject to verification and applicable law, a return or replacement may be considered if:',
        ],
        bullets: [
          'The product received is damaged.',
          'The wrong product has been delivered.',
          'The product is defective or malfunctioning.',
          'The product materially differs from its description or agreed specifications.',
          'The package is incomplete or contains missing components.',
          'Another circumstance covered by applicable law or the product-specific policy applies.',
        ],
      },
      {
        heading: '3. Change-of-Mind Returns',
        paragraphs: [
          'Returns requested solely due to a change of mind, personal preference or incorrect product selection will be governed by the return conditions displayed for the relevant product.',
          'Some wellness products may have reasonable hygiene or safety restrictions once opened or used. Any such restrictions will be disclosed before purchase and will not override statutory consumer rights.',
        ],
      },
      {
        heading: '4. How to Request a Return or Replacement',
        paragraphs: ['To initiate a request:'],
        bullets: [
          'Contact contactus@simplycura.com or call +91 90195 35387.',
          'Provide your order number and registered contact details.',
          'Explain the reason for your request.',
          'Share photographs or videos where relevant to demonstrate damage, defects or incorrect delivery.',
          'Follow the instructions provided by our support team.',
        ],
        afterParagraphs: [
          'Our team may request additional information where reasonably necessary to assess the request.',
        ],
      },
      {
        heading: '5. Product Condition',
        paragraphs: [
          'Where a return is approved, customers may be asked to return the product with its original packaging, accessories, manuals and other supplied components, where reasonably applicable.',
          'However, the absence of original packaging will not automatically remove statutory remedies for defective, damaged or misdescribed products.',
        ],
      },
      {
        heading: '6. Inspection and Resolution',
        paragraphs: [
          'Returned products may be inspected to understand the reported issue and determine the appropriate resolution.',
          'Depending on the circumstances and applicable law, the resolution may include:',
        ],
        bullets: [
          'Replacement.',
          'Repair, where appropriate.',
          'Refund.',
          'Another legally applicable remedy.',
        ],
      },
      {
        heading: '7. Non-Eligible Requests',
        paragraphs: [
          'A return request may be declined where it falls outside the disclosed product-specific return conditions and no statutory remedy applies.',
          'Examples may include:',
        ],
        bullets: [
          'Change-of-mind requests outside the applicable return window.',
          'Damage caused by improper use or unauthorised modification.',
          'Issues arising from use contrary to the product instructions.',
        ],
        afterParagraphs: [
          'These conditions will not be used to deny remedies that customers are entitled to under applicable law.',
        ],
      },
      {
        heading: '8. Return Shipping',
        paragraphs: [
          'Where a return or replacement is accepted due to a defect, damage, incorrect delivery or other issue attributable to SimplyCura, the applicable return logistics will be arranged in accordance with applicable law.',
          'For other eligible returns, any applicable return shipping arrangements or charges will be communicated before the return is completed.',
        ],
      },
      {
        heading: '9. Refunds',
        paragraphs: [
          'Where a refund is approved, it will be processed in accordance with the Refund Policy.',
        ],
      },
      {
        heading: '10. Contact Us',
        paragraphs: [
          'Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
  {
    id: 'refund-policy',
    title: 'Refund Policy',
    shortTitle: 'Refund Policy',
    effectiveDate: '2 January 2027',
    summary: 'Approved refunds are initiated within 5–7 business days to the original payment method.',
    intro: ['This policy explains how refunds are handled for purchases made through www.simplycura.com.'],
    sections: [
      {
        heading: '1. When a Refund May Be Issued',
        paragraphs: ['A refund may be applicable in circumstances including:'],
        bullets: [
          'An order cancelled by SimplyCura after payment has been received.',
          'An eligible customer cancellation.',
          'An approved return.',
          'A defective, damaged, incorrect or materially misdescribed product, where a refund is the applicable remedy.',
          'A failed transaction where money has been debited but the order has not been successfully placed.',
          'Other circumstances where a refund is required under applicable law.',
        ],
      },
      {
        heading: '2. Refund Approval',
        paragraphs: [
          'Refund eligibility will be assessed based on the applicable product policy, order details and circumstances of the request.',
          'Where additional verification is reasonably required, our support team may request relevant information.',
        ],
      },
      {
        heading: '3. Refund Processing',
        paragraphs: [
          'Once a refund is approved, SimplyCura will initiate the refund within 5–7 business days, or within any shorter period required by applicable law. However, the actual processing time may be extended due to technical issues or delays on the part of the bank or payment service provider.',
          "The actual time taken for the amount to reflect in the customer's account may depend on the bank, card issuer, UPI provider or payment service provider.",
        ],
      },
      {
        heading: '4. Mode of Refund',
        paragraphs: [
          'Where possible, refunds will be processed through the original payment method.',
          'If this is not possible, an alternative lawful refund method may be arranged in consultation with the customer.',
        ],
      },
      {
        heading: '5. Shipping Charges',
        paragraphs: [
          'The treatment of shipping or delivery charges will depend on the reason for the refund and applicable law.',
          "Where the issue arises from an incorrect, defective, damaged or non-conforming product, any refund will be handled in accordance with the customer's legal rights.",
        ],
      },
      {
        heading: '6. Failed or Duplicate Payments',
        paragraphs: [
          'If an amount is debited but the order is not confirmed, please contact us with the transaction reference and relevant payment details.',
          'For duplicate payments, we will verify the transaction and arrange the appropriate refund where applicable.',
        ],
      },
      {
        heading: '7. Refund Status',
        paragraphs: [
          'Customers may contact our support team to check the status of an approved refund.',
          'Please provide your order number and relevant transaction reference.',
        ],
      },
      {
        heading: '8. Contact Us',
        paragraphs: [
          'Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
  {
    id: 'payment-policy',
    title: 'Payment Policy',
    shortTitle: 'Payment Policy',
    effectiveDate: '2 January 2027',
    summary: 'Accepted payment methods, payment security, failed transactions, and duplicate charges.',
    intro: [
      'This Payment Policy explains the payment methods and transaction-related conditions applicable to purchases made through www.simplycura.com.',
    ],
    sections: [
      {
        heading: '1. Accepted Payment Methods',
        paragraphs: ['Available payment methods will be displayed during checkout and may include:'],
        bullets: [
          'UPI.',
          'Debit and credit cards.',
          'Net banking.',
          'Wallets.',
          'Other payment methods supported by our payment service providers.',
          'Cash on Delivery, where specifically offered.',
        ],
        afterParagraphs: [
          "The availability of a payment method may vary depending on the customer's location, order value and payment provider.",
        ],
      },
      {
        heading: '2. Payment Confirmation',
        paragraphs: [
          'An order may be processed after successful payment confirmation, subject to order acceptance and product availability.',
          'An acknowledgement of a payment transaction does not necessarily mean that the order has been accepted.',
        ],
      },
      {
        heading: '3. Payment Security',
        paragraphs: [
          'Online payments may be processed through third-party payment gateways.',
          'Customers should ensure that they use authorised payment methods and avoid sharing passwords, OTPs, PINs or other confidential payment credentials.',
          'SimplyCura will not request your payment password or OTP over a phone call, email or message.',
        ],
      },
      {
        heading: '4. Failed Transactions',
        paragraphs: [
          'If payment is unsuccessful, the order may not be confirmed.',
          'If money has been debited despite an unsuccessful order, please contact our support team with the transaction reference.',
          'We will verify the transaction and arrange the appropriate resolution where applicable.',
        ],
      },
      {
        heading: '5. Duplicate Payments',
        paragraphs: [
          'If you believe that you have been charged more than once for the same order, contact us with the relevant transaction details.',
          'After verification, any eligible duplicate payment will be refunded.',
        ],
      },
      {
        heading: '6. Pricing and Taxes',
        paragraphs: [
          'Product prices, applicable taxes and delivery charges will be displayed before order completion.',
          'The final payable amount will be shown at checkout.',
        ],
      },
      {
        heading: '7. Cash on Delivery',
        paragraphs: [
          'Where Cash on Delivery is available, the applicable conditions, order limits and payment instructions will be communicated during checkout.',
          'Customers are expected to provide accurate delivery details and be available to complete the payment at delivery.',
        ],
      },
      {
        heading: '8. Contact Us',
        paragraphs: [
          'Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
  {
    id: 'warranty-policy',
    title: 'Warranty Policy',
    shortTitle: 'Warranty Policy',
    effectiveDate: '2 January 2027',
    summary: 'Coverage for manufacturing defects, exclusions, and how to submit a warranty claim.',
    intro: [
      'SimplyCura aims to provide products that meet the specifications and quality standards represented on our website.',
      'Certain products may carry a warranty, depending on their design, components and intended use.',
    ],
    sections: [
      {
        heading: '1. Product-Specific Warranty',
        paragraphs: [
          'Warranty availability and duration may differ between products.',
          'Where applicable, the warranty period and coverage will be specified on the relevant product page, packaging or warranty documentation.',
          'Customers should review the applicable warranty information before purchasing.',
        ],
      },
      {
        heading: '2. What May Be Covered',
        paragraphs: [
          'Subject to the product-specific warranty, coverage may include manufacturing defects or functional failures arising during the applicable warranty period.',
          'The specific coverage will depend on the product and its stated warranty terms.',
        ],
      },
      {
        heading: '3. What May Not Be Covered',
        paragraphs: ['Unless applicable law requires otherwise, warranty coverage may not extend to:'],
        bullets: [
          'Damage caused by misuse or improper handling.',
          'Unauthorised repairs or modifications.',
          'Normal wear and tear.',
          'Damage caused by failure to follow product instructions.',
          'Accidental damage or external causes not covered by the warranty.',
        ],
      },
      {
        heading: '4. How to Make a Warranty Claim',
        paragraphs: [
          'To raise a warranty request, contact Email: contactus@simplycura.com or Phone: +91 90195 35387.',
          'Please provide:',
        ],
        bullets: [
          'Order number or proof of purchase.',
          'Product name.',
          'Description of the issue.',
          'Photographs or videos where relevant.',
          'Any other information reasonably required to assess the claim.',
        ],
      },
      {
        heading: '5. Warranty Assessment and Resolution',
        paragraphs: [
          'Following assessment, the applicable resolution may include repair, replacement or another remedy as specified by the product warranty and applicable law.',
        ],
      },
      {
        heading: '6. Statutory Rights',
        paragraphs: [
          'This policy does not limit any consumer rights or remedies available under applicable law.',
          'A warranty is additional to, and does not replace, statutory consumer protections.',
        ],
      },
      {
        heading: '7. Contact Us',
        paragraphs: [
          'SimplyCura Private Limited · Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
  {
    id: 'disclosure-policy',
    title: 'Product Information & Disclosure Policy',
    shortTitle: 'Product Disclosure',
    effectiveDate: '2 January 2027',
    summary: 'How specifications, pricing, images, and regulatory disclosures are presented.',
    intro: [
      'SimplyCura is committed to providing customers with clear and relevant product information so they can make informed purchase decisions.',
      'This policy explains how product information is presented on www.simplycura.com.',
    ],
    sections: [
      {
        heading: '1. Product Descriptions',
        paragraphs: [
          'Each product page will provide relevant information about the product, which may include:',
        ],
        bullets: [
          'Product name and description.',
          'Intended use and key features.',
          'Specifications and dimensions.',
          'Materials and components.',
          'Package contents.',
          'Instructions for use.',
          'Precautions and safety warnings.',
          'Product images and illustrations.',
          'Country of origin.',
          'Manufacturer, packer or importer details, where applicable.',
          'MRP and selling price.',
          'Applicable taxes and delivery charges.',
          'Warranty details, where applicable.',
          'Return, replacement and refund eligibility.',
        ],
        afterParagraphs: [
          'The exact information displayed will depend on the nature and regulatory classification of the product.',
        ],
      },
      {
        heading: '2. Pre-Purchase Disclosure',
        paragraphs: [
          'Relevant product information will be made available before a customer completes a purchase, including on the product page and during the cart or checkout process, as applicable.',
          'Customers are encouraged to review this information before placing an order.',
        ],
      },
      {
        heading: '3. Accuracy of Information',
        paragraphs: [
          'We make reasonable efforts to ensure that product information is accurate and updated.',
          'If we identify a material error in a product description, specification or price, we will take appropriate corrective action in accordance with applicable law.',
        ],
      },
      {
        heading: '4. Images and Visual Representations',
        paragraphs: [
          'Product images are intended to represent the product and help customers understand its appearance and features.',
          'Minor visual variations may occur due to lighting, photography, screen settings or packaging updates.',
          'Such variations will not excuse a material difference between the product supplied and the product described or agreed to be supplied.',
        ],
      },
      {
        heading: '5. Product Instructions and Warnings',
        paragraphs: [
          'Customers should follow the product instructions and safety warnings provided on the website, packaging or accompanying documentation.',
          'Where a product has specific limitations, precautions or suitability requirements, relevant information will be disclosed as applicable.',
        ],
      },
      {
        heading: '6. Pricing and Offers',
        paragraphs: [
          'The applicable selling price, MRP, taxes, delivery charges and promotional conditions will be disclosed before the order is placed.',
          'Any price reduction or promotional offer will be communicated in accordance with applicable law.',
        ],
      },
      {
        heading: '7. Product-Specific Policies',
        paragraphs: [
          'Warranty, return, replacement, cancellation and refund conditions may differ between products.',
          'Where applicable, the relevant conditions will be disclosed on the product page or through the associated policy.',
        ],
      },
      {
        heading: '8. Regulatory Disclosures',
        paragraphs: [
          'Product information and declarations will be provided in accordance with applicable Indian laws and regulations, including relevant consumer protection, Legal Metrology and product-specific requirements.',
        ],
      },
      {
        heading: '9. Contact Us',
        paragraphs: [
          'For questions about product descriptions, specifications or disclosures:',
          'Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
  {
    id: 'health-disclaimer',
    title: 'Health & Product Disclaimer',
    shortTitle: 'Health Disclaimer',
    effectiveDate: '2 January 2027',
    summary: 'General wellness scope, safe usage guidance, and non-medical disclaimer.',
    intro: [
      'SimplyCura offers products intended to support wellness, ergonomics and everyday lifestyle improvement.',
      'The information provided on our website is intended to help customers understand our products and their intended use.',
    ],
    sections: [
      {
        heading: '1. General Wellness Information',
        paragraphs: [
          'Unless expressly stated and legally permitted for a particular product, information on this website is for general educational and informational purposes.',
          'It should not be treated as medical advice, diagnosis or treatment.',
        ],
      },
      {
        heading: '2. No Guaranteed Outcomes',
        paragraphs: [
          'Individual experiences and results may vary.',
          'Product outcomes may depend on factors such as individual requirements, correct usage, consistency, lifestyle and other circumstances.',
          'SimplyCura does not guarantee a particular health or wellness outcome unless a specific guarantee is expressly provided and legally valid.',
        ],
      },
      {
        heading: '3. Medical Conditions',
        paragraphs: [
          'Our products should not be considered substitutes for medical consultation, prescribed treatment or professional healthcare.',
          'If you have a medical condition, are undergoing treatment, or are uncertain whether a product is suitable for you, consult a qualified healthcare professional before use.',
        ],
      },
      {
        heading: '4. Product Instructions and Safety',
        paragraphs: ['Customers must:'],
        bullets: [
          'Read the instructions before using a product.',
          'Follow the recommended usage guidance.',
          'Observe all warnings and precautions.',
          'Avoid using products for purposes other than their stated intended use.',
          'Stop using a product if they experience unexpected discomfort or an adverse reaction and seek appropriate professional advice.',
        ],
      },
      {
        heading: '5. Product-Specific Information',
        paragraphs: [
          'Product descriptions, specifications, intended use, materials, limitations and safety information will be provided on the relevant product pages or packaging, as applicable.',
          'Customers should review this information before purchase and use.',
        ],
      },
      {
        heading: '6. No Replacement for Professional Advice',
        paragraphs: [
          'Nothing on this website should be interpreted as a recommendation to discontinue prescribed medication, avoid medical treatment or ignore professional healthcare advice.',
        ],
      },
      {
        heading: '7. Contact Us',
        paragraphs: [
          'For product-related questions, contact Email: contactus@simplycura.com or Phone: +91 90195 35387.',
        ],
      },
    ],
  },
  {
    id: 'grievance-policy',
    title: 'Grievance Redressal Policy',
    shortTitle: 'Grievance Redressal',
    effectiveDate: '2 January 2027',
    summary: 'Complaints acknowledged within 48 hours and addressed within one month.',
    intro: [
      'SimplyCura is committed to addressing customer complaints and concerns in a fair, transparent and timely manner.',
      'This policy explains how customers can raise grievances relating to products, orders, payments, delivery, returns, refunds or other services.',
    ],
    sections: [
      {
        heading: '1. How to Raise a Grievance',
        paragraphs: [
          'Customers may contact us through:',
          'SimplyCura Grievance Redressal Team · Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST · Website: https://www.simplycura.com',
        ],
      },
      {
        heading: '2. Information to Include',
        paragraphs: ['To help us investigate your complaint, please provide:'],
        bullets: [
          'Your name.',
          'Registered email address or mobile number.',
          'Order number, where applicable.',
          'A clear description of the issue.',
          'Relevant photographs, transaction references or supporting documents, where applicable.',
        ],
      },
      {
        heading: '3. Acknowledgement and Resolution',
        paragraphs: [
          'We will acknowledge consumer complaints within 48 hours of receipt, provide a copy of the complaint as recorded where required, and endeavour to resolve the complaint within one month from the date of receipt, in accordance with applicable law.',
        ],
      },
      {
        heading: '4. Escalation',
        paragraphs: [
          'If a customer is not satisfied with the resolution, they may reply to the existing complaint communication requesting further review.',
          'Customers may also approach the appropriate consumer dispute redressal authority.',
        ],
      },
      {
        heading: '5. National Consumer Helpline',
        paragraphs: ['Customers may also raise consumer grievances through the National Consumer Helpline:'],
        link: {
          label: 'https://consumerhelpline.gov.in/',
          href: 'https://consumerhelpline.gov.in/',
        },
      },
      {
        heading: '6. Fair Treatment',
        paragraphs: [
          'SimplyCura will make reasonable efforts to investigate complaints objectively and provide appropriate resolutions in accordance with applicable law and the relevant product policies.',
        ],
      },
      {
        heading: '7. Contact Details',
        paragraphs: [
          'SimplyCura Private Limited · Email: contactus@simplycura.com · Phone: +91 90195 35387 · Working Hours: Monday to Saturday, 9:30 AM to 5:30 PM IST.',
        ],
      },
    ],
  },
] as const;

export function getPolicyById(id: PolicyId): PolicyDocument {
  return POLICIES.find((p) => p.id === id) ?? POLICIES[0];
}
