'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'What can I keep track of?',
    answer:
      'Save job links, track each application stage, set follow-up dates, mark priorities, and keep notes and referral details with the opportunity they belong to.',
  },
  {
    question: 'Can I add jobs from Telegram?',
    answer:
      'Yes. Share a job link with the Job Radar bot or connect a Telegram group to a pod. You can also add roles manually or pick one from the public feed.',
  },
  {
    question: 'Can pod members see my applications?',
    answer:
      'No. A pod shares job opportunities. Your application status, notes, follow-up dates, and referral details stay in your personal pipeline.',
  },
  {
    question: 'Does Job Radar apply to jobs for me?',
    answer:
      'No. You choose which roles to pursue and apply through the employer’s application page. Job Radar helps you keep track of your progress and next steps.',
  },
  {
    question: 'How do AI credits work?',
    answer:
      'The 3-day trial includes 20 AI captures total. After the first successful paid renewal, Pro includes 20 per UTC day and 60 per subscription month. Manual entry and public feed tracking do not use credits. Billing is still in test mode.',
  },
];

export function FaqAccordion() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  return (
    <section id="faq" className="landing-section landing-faq">
      <div className="landing-container landing-faq-layout">
        <div className="landing-faq-heading">
          <p className="landing-section-intro">Common questions</p>
          <h2>Know how it works before you begin.</h2>
          <p>Clear answers about shared leads, private applications, and AI capture.</p>
        </div>
        <div className="landing-faq-list">
          {faqs.map((faq, index) => (
            <div className="landing-faq-item" key={faq.question}>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  aria-expanded={openFaq === index}
                  aria-controls={`landing-faq-answer-${index}`}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={19}
                    className={openFaq === index ? 'landing-faq-chevron-open' : ''}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {openFaq === index && <p id={`landing-faq-answer-${index}`}>{faq.answer}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
