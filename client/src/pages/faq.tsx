import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import './Faq.css';

export const Route = createFileRoute('/faq')({ component: Faq });

const QUESTIONS: Array<{ question: string; answer: string }> = [
  {
    question: 'Is it free?',
    answer:
      'Some places are free. Others charge. Every place says what it costs before you go — the list shows FREE, a price, or COST UNKNOWN.',
  },
  {
    question: 'Do I need an account?',
    answer: 'No. This repair journey does not ask you to register or sign in.',
  },
  {
    question: 'What if my item cannot be fixed?',
    answer:
      'Your recommendation includes reuse, other circular choices, and recycling as alternatives.',
  },
  {
    question: 'Why do you ask for my ZIP code or city?',
    answer:
      'So we can show places near you, and how far each one is. We never ask for your exact location.',
  },
];

/**
 * FAQ page (decision 76): the questions and answers moved off the landing
 * page. The four questions are the canonical set (page-redesigns.md §1):
 * cost, account, what if repair fails, and why the ZIP code is asked.
 * The page is titled "Questions" — "FAQ" is not a word the visitor reads.
 *
 * Each row is a button that opens its answer (S12.1). The page used
 * native <details>/<summary> before, and the question labels did not
 * paint on first load in the live browser — the rows showed only the
 * disclosure triangles until a disclosure was clicked, although the
 * labels were in the DOM and the computed colour was dark on white.
 * The defect did not reproduce in this VM's Chromium under any
 * condition tried (light and dark mode, 390 and 1280 px, 200% zoom,
 * fonts blocked, fonts delayed, no system Montserrat), so no single
 * cause in the page's own CSS or fonts could be named from the
 * evidence. The one piece of rendering the labels depended on that
 * nothing else on the page uses is the browser's own
 * <summary> disclosure — its marker and its text layout are drawn
 * by each engine's disclosure code, not by the page — so the rows
 * no longer depend on it: the label is plain text in a button, and
 * the triangle is drawn by the page's own CSS. Closed by default,
 * opening independently, keyboard operable (Tab reaches the button,
 * Enter or Space opens it), with aria-expanded and aria-controls so
 * a screen reader hears the state. The live re-check after the push
 * is the confirmation that the labels paint there.
 */
function Faq() {
  return (
    <div className="faq-page">
      <Link to="/" className="faq-page__back">
        ← Back
      </Link>
      <h1>Questions</h1>
      <div className="faq-page__list">
        {QUESTIONS.map((item, i) => (
          <FaqRow key={item.question} item={item} index={i} />
        ))}
      </div>
    </div>
  );
}

function FaqRow({
  item,
  index,
}: {
  item: { question: string; answer: string };
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `faq-answer-${index}`;
  return (
    <div className="faq-page__item">
      <button
        type="button"
        className="faq-page__question"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        <span className="faq-page__triangle" aria-hidden="true" />
        <span className="faq-page__question-text">{item.question}</span>
      </button>
      <div id={panelId} className="faq-page__answer" hidden={!open}>
        <p>{item.answer}</p>
      </div>
    </div>
  );
}
