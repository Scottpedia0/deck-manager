export const SAMPLE_DECKS = [
  {
    title: "Sample Deck Alpha",
    slug: "sample-deck-alpha",
    description: "Demo deck seeded for local testing.",
    password: "alpha123",
    additionalResourceUrl: "https://example.com/alpha-resources",
    html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sample Deck Alpha</title>
    <style>
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        background: linear-gradient(135deg, #eff6ff, #dbeafe);
        color: #0f172a;
      }
      main {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 48px 24px;
      }
      section {
        max-width: 720px;
        background: rgba(255, 255, 255, 0.85);
        border-radius: 32px;
        padding: 48px;
        box-shadow: 0 20px 60px rgba(15, 23, 42, 0.12);
      }
      h1 {
        font-size: 2.8rem;
        margin-bottom: 1.5rem;
        letter-spacing: -0.02em;
      }
      h2 {
        font-size: 2rem;
        margin-bottom: 1rem;
        margin-top: 0;
        letter-spacing: -0.01em;
      }
      p {
        font-size: 1.1rem;
        line-height: 1.6;
      }
      ul {
        margin-top: 1.5rem;
        padding-left: 1.5rem;
        font-size: 1.05rem;
      }
      li + li {
        margin-top: 0.65rem;
      }
    </style>
  </head>
  <body>
    <main>
      <section>
        <h1>Alpha Launch Brief</h1>
        <p>
          This seeded deck demonstrates how your exported HTML renders inside the password manager.
          Replace this with your real deck to see styling and behavior carry through.
        </p>
        <ul>
          <li>Three product pillars for 2025 roadmap</li>
          <li>Adoption numbers and activation funnel</li>
          <li>Executive asks and next checkpoints</li>
        </ul>
        
        <h2 style="margin-top: 3rem; font-size: 2rem;">Product Overview</h2>
        <p>
          Our product suite has seen tremendous growth over the past quarter. We've expanded our user base
          by 150% and improved retention rates significantly. The team has been working hard to deliver
          features that matter most to our customers.
        </p>
        <p>
          Key metrics show strong performance across all segments. User engagement is up, churn is down,
          and customer satisfaction scores have reached new highs. We're excited to share these results
          with the broader team.
        </p>
        
        <h2 style="margin-top: 3rem; font-size: 2rem;">Technical Achievements</h2>
        <ul>
          <li>Deployed new infrastructure that improved performance by 40%</li>
          <li>Implemented advanced caching strategies reducing load times</li>
          <li>Enhanced security protocols with multi-factor authentication</li>
          <li>Launched API v2 with improved documentation and developer experience</li>
          <li>Optimized database queries reducing server costs by 25%</li>
        </ul>
        
        <h2 style="margin-top: 3rem; font-size: 2rem;">Market Analysis</h2>
        <p>
          The market has been evolving rapidly, and we've positioned ourselves well to take advantage
          of emerging trends. Our competitive analysis shows we're leading in innovation and customer
          satisfaction compared to our main competitors.
        </p>
        <p>
          Customer feedback has been overwhelmingly positive. We've received hundreds of testimonials
          praising our user experience and the value we provide. This validation reinforces our strategy
          and motivates the team to continue pushing boundaries.
        </p>
        
        <h2 style="margin-top: 3rem; font-size: 2rem;">Upcoming Features</h2>
        <p>
          Looking ahead, we have an exciting roadmap planned. Q2 will see the launch of several major
          features that have been in development for months. These include advanced analytics, improved
          collaboration tools, and integrations with popular third-party services.
        </p>
        <ul>
          <li>Real-time collaboration features</li>
          <li>Advanced reporting and analytics dashboard</li>
          <li>Mobile app improvements</li>
          <li>New integration partnerships</li>
          <li>Enhanced security features</li>
        </ul>
        
        <h2 style="margin-top: 3rem; font-size: 2rem;">Team Growth</h2>
        <p>
          Our team has grown from 15 to 28 members this quarter. We've hired top talent across engineering,
          design, and product roles. The new team members bring fresh perspectives and expertise that will
          help us scale effectively.
        </p>
        <p>
          We've also invested heavily in team development and culture. Regular training sessions, hackathons,
          and team building activities have strengthened our collaborative spirit and improved overall
          productivity.
        </p>
        
        <h2 style="margin-top: 3rem; font-size: 2rem;">Financial Highlights</h2>
        <p>
          Revenue has grown 200% year-over-year, exceeding our projections. We've achieved profitability
          ahead of schedule and are well-positioned for continued growth. Customer acquisition costs have
          decreased while lifetime value has increased, demonstrating strong unit economics.
        </p>
        
        <h2 style="margin-top: 3rem; font-size: 2rem;">Conclusion</h2>
        <p>
          This has been an exceptional quarter for Alpha. We've made significant progress across all
          areas of the business and are excited about what's to come. Thank you to everyone who has
          contributed to this success.
        </p>
        <p style="margin-top: 2rem; font-weight: 600;">
          If you can scroll through all this content, then the scrolling fix is working correctly!
        </p>
      </section>
      <script>
        window.addEventListener("load", () => {
          setTimeout(() => {
            const main = document.querySelector("main");
            if (!main) return;

            const dynamicSection = document.createElement("section");
            dynamicSection.style.marginTop = "64px";
            dynamicSection.innerHTML = \`
              <h2 style="font-size: 2rem; margin-bottom: 1rem;">Deferred Appendix</h2>
              <p>
                This appendix renders 1.5 seconds after load to simulate decks that inject additional content
                asynchronously (for example, analytics widgets, chart renders, or late-loading images).
                The viewer should resize to fit this content without truncation.
              </p>
              <p>
                Confirm that the shared deck surface expands once this section appears. If not, update the
                viewer logic so late-arriving elements trigger a resize.
              </p>
              <ul style="margin-top: 1.5rem; padding-left: 1.5rem; font-size: 1.05rem;">
                <li>Step 1: Load the deck and wait for the appendix to appear.</li>
                <li>Step 2: Ensure you can scroll to the bottom of this new section.</li>
                <li>Step 3: Verify the viewer height adjusts automatically.</li>
              </ul>
              <p style="margin-top: 2rem; font-weight: 600;">
                If you are reading this message, the resize-on-mutation behavior is working correctly.
              </p>
            \`;

            main.appendChild(dynamicSection);
          }, 1500);
        });
      </script>
    </main>
  </body>
</html>`,
  },
  {
    title: "Sample Deck Beacon",
    slug: "sample-deck-beacon",
    description: "Second seeded deck to validate multiple share links.",
    password: "beacon456",
    additionalResourceUrl: "https://example.com/beacon-kit",
    html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sample Deck Beacon</title>
    <style>
      :root {
        color-scheme: dark;
      }
      body {
        margin: 0;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        background: radial-gradient(circle at top, #0ea5e9, #0f172a 55%);
        color: #e0f2fe;
      }
      main {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 40px 20px;
      }
      article {
        width: min(820px, 100%);
        border-radius: 28px;
        padding: 42px;
        background: rgba(15, 23, 42, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.25);
        backdrop-filter: blur(18px);
        box-shadow: 0 24px 80px rgba(14, 165, 233, 0.25);
      }
      h2 {
        font-size: clamp(2.2rem, 5vw, 3rem);
        margin-bottom: 1rem;
      }
      h3 {
        font-size: clamp(1.5rem, 4vw, 1.75rem);
        margin-bottom: 0.75rem;
        color: rgba(224, 242, 254, 0.95);
      }
      p {
        font-size: 1.05rem;
        line-height: 1.7;
        color: rgba(224, 242, 254, 0.85);
      }
      ul {
        margin-top: 0.5rem;
        padding-left: 1.5rem;
        color: rgba(224, 242, 254, 0.85);
      }
      li {
        margin-top: 0.5rem;
      }
      footer {
        margin-top: 2rem;
        font-size: 0.9rem;
        color: rgba(148, 163, 184, 0.9);
        text-transform: uppercase;
        letter-spacing: 0.18em;
      }
    </style>
  </head>
  <body>
    <main>
      <article>
        <h2>Beacon Quarterly Update</h2>
        <p>
          Deck Beacon highlights the sandboxed rendering approach. Embedded scripts and styles from your
          slide builder execute inside an isolated iframe so the admin UI remains safe.
        </p>
        
        <h3 style="margin-top: 2.5rem; font-size: 1.75rem;">Q4 Performance Review</h3>
        <p>
          The fourth quarter has been transformative for Beacon. We've achieved record-breaking metrics
          across all departments and delivered on commitments that seemed ambitious just three months ago.
          The team's dedication and strategic execution have been exceptional.
        </p>
        
        <h3 style="margin-top: 2.5rem; font-size: 1.75rem;">Engineering Milestones</h3>
        <p>
          Our engineering team has shipped over 40 features this quarter, including major platform
          improvements and new capabilities. The infrastructure upgrades have been particularly impactful,
          reducing latency by 60% and improving system reliability to 99.9% uptime.
        </p>
        <ul style="margin-top: 1rem;">
          <li>Microservices architecture migration completed</li>
          <li>Automated testing coverage increased to 85%</li>
          <li>Continuous deployment pipeline established</li>
          <li>Performance monitoring and alerting system implemented</li>
          <li>Security audit passed with zero critical issues</li>
        </ul>
        
        <h3 style="margin-top: 2.5rem; font-size: 1.75rem;">Product Innovation</h3>
        <p>
          Product development has been firing on all cylinders. We've launched three major features that
          have received overwhelmingly positive feedback from users. The new dashboard redesign has been
          particularly well-received, with users reporting improved workflow efficiency.
        </p>
        <p>
          Our user research initiatives have provided valuable insights that are shaping our roadmap.
          Customer interviews revealed unmet needs that we're now addressing in upcoming releases.
          The product-market fit continues to strengthen as we better understand our users.
        </p>
        
        <h3 style="margin-top: 2.5rem; font-size: 1.75rem;">Customer Success</h3>
        <p>
          Customer satisfaction scores have reached an all-time high of 4.8/5.0. Support ticket volume
          has decreased by 30% while customer base has grown, indicating improved product quality and
          better documentation. Our customer success team has been instrumental in building strong
          relationships with key accounts.
        </p>
        <p>
          We've expanded our customer success program with dedicated account managers for enterprise
          clients. The personalized approach has resulted in increased retention and expansion revenue.
          Customers appreciate the proactive support and strategic guidance we provide.
        </p>
        
        <h3 style="margin-top: 2.5rem; font-size: 1.75rem;">Partnerships and Integrations</h3>
        <p>
          Strategic partnerships have opened new opportunities for growth. We've integrated with five
          major platforms, expanding our reach and making Beacon more valuable to existing customers.
          These integrations have contributed to a 25% increase in feature adoption.
        </p>
        <ul style="margin-top: 1rem;">
          <li>Integration with major CRM platforms</li>
          <li>API partnerships with data providers</li>
          <li>Marketplace listings on popular platforms</li>
          <li>Co-marketing initiatives with complementary services</li>
        </ul>
        
        <h3 style="margin-top: 2.5rem; font-size: 1.75rem;">Looking Forward</h3>
        <p>
          Q1 looks even more promising with several major initiatives in the pipeline. We're planning
          to expand into new markets, launch enterprise features, and continue improving our core platform.
          The momentum we've built provides a strong foundation for continued success.
        </p>
        <p>
          Our team is energized and ready to tackle the challenges ahead. With the investments we've
          made in infrastructure, talent, and processes, we're well-positioned to scale efficiently
          and deliver exceptional value to our customers.
        </p>
        
        <footer style="margin-top: 3rem;">
          <p style="font-weight: 600; color: rgba(224, 242, 254, 1);">
            ✅ Scroll test: If you can see this footer, scrolling is working perfectly!
          </p>
          Updated for the latest launch cycle
        </footer>
      </article>
    </main>
  </body>
</html>`,
  },
];
