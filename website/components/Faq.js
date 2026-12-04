'use client';

const questions = [
  ['Where is the Department headquarters?', 'The Department headquarters is in Vijayawada, Andhra Pradesh. See the Contact Us page for address and phone details.'],
  ['Where can I find fisheries welfare schemes?', 'Open the Schemes section to browse published welfare and subsidy schemes and their guidelines.'],
  ['How do I submit a grievance?', 'Use the Submit a Grievance page to provide your contact details and describe the issue.']
];

export default function Faq() {
  return (
    <section className="faq-section" aria-labelledby="faq-title">
      <h3 id="faq-title" className="section-title">Frequently asked questions</h3>
      {questions.map(([question, answer]) => (
        <details className="faq-item" key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}
