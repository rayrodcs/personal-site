export function About() {
  return (
    <section id="about" className="split">
      <div className="portrait">
        <h2>About me</h2>
        <img src="/rooms/about.webp" width="640" height="640" loading="lazy"
          alt="My red RR cap, a blue coupe model, manga and a game controller overlooking the city" />
      </div>
      <div>
        <p>I’m Ray, a full-stack engineer from New York. At LT Equipment, there are
          two of us writing the software for four commercial attractions.</p>
        <p>We ship every week. I get to pitch features, design the screens and
          write the code. I’m also on the phone with customers when something
          goes wrong, if they need help integrating our software into theirs,
          or planning a special feature for them.</p>
        <p>When I can’t reproduce a bug, I ask the customer to walk me through
          what they did. One time it came down to which screen we started on.
          I was already in a game and they hadn’t started one yet.</p>
        <p>I review my teammate’s code and we track down bugs together.
          When I make a bigger change, I write up how it works and why I
          made it, then walk them through it.</p>
        <p>I got my start as a research intern in the University at Buffalo’s
          nanosatellite lab. Lately I’ve been interested in robotics and applied AI.</p>
        <p>Outside of work, I’m into games, anime, Formula 1 and cars. That’s why
          there’s a blue coupe parked on my little block of New York.</p>
      </div>
    </section>
  )
}
