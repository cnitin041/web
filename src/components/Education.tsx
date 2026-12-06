const education = [
  {
    degree: 'B.Tech in AI & Data Science',
    institution: 'Arya College of Engineering & I.T',
    date: '2024',
    details: [
      'Completed with 8.78 CGPA',
      'Presented research paper on "Characteristics & Comparative Analysis of MongoDB" at a national conference',
    ],
  },
]

export default function Education() {
  return (
    <section className="section" id="education">
      <p className="chapter-label"><span>04</span> THE TRAINING GROUNDS</p>
      <div className="section-header">
        <h2>Where it began<span>.</span></h2>
        <div className="section-line" />
      </div>

      <p className="section-subtitle">Education &amp; foundations</p>
      <div className="education-grid">
        {education.map((edu) => (
          <div key={edu.degree} className="education-card">
            <h3>{edu.degree}</h3>
            <p className="education-institution">{edu.institution}</p>
            <p className="education-date">{edu.date}</p>
            <ul className="education-details">
              {edu.details.map((detail, i) => (
                <li key={i}>{detail}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
