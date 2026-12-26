export function About() {
  return (
    <section id="about" className="split">
      <div className="portrait">
        <h2>About me</h2>
        <img src="/rooms/about.webp" width="640" height="640" loading="lazy"
          alt="My red RR cap, a blue coupe model, manga and a game controller overlooking the city" />
      </div>
      <div>
        <p>I’m Ray, a full-stack software engineer from New York. I like following a
          problem wherever it leads. When a customer calls with a bug I can’t
          reproduce, I want to see what they did before they hit it.</p>
        <p>At LT Equipment, I’m one of two developers working on four commercial
          attractions. I talk to customers, pitch features, design the screens
          people use and support the software after our weekly releases.</p>
        <p>I mentor my teammate through planning, code reviews and debugging.
          I started writing short architecture notes and demoing changes so
          they could work through new features more independently.</p>
        <p>I got my start as a research intern in the University at Buffalo’s
          nanosatellite lab. These days I’m curious about robotics and applied AI,
          especially where software has to make sense of the physical world.</p>
        <p>Outside of work, I’m into games, anime, Formula 1 and cars. That’s why
          there’s a blue coupe parked on my little block of New York.</p>
      </div>
    </section>
  )
}
