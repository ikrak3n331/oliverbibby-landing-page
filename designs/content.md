# Homepage copy deck

For the designer. All copy here is final and can be pasted. Text after a **bold label** is the copy; everything in *italics* is a note and should not appear on the page.

House style: Australian spelling, no serial comma, curly apostrophes, no em dashes. Capitalisation of nav, buttons and principle names follows the current site.

---

## 1. Shared content

### 1.1 Page title and meta

- **Title:** Oliver Bibby | Experience Leader
- **Meta description:** Oliver Bibby is a Melbourne-based experience leader connecting people, technology and strategy to create better digital experiences.
- **html lang:** en-AU

### 1.2 Navigation

| Label | Link |
|---|---|
| Oliver Bibby (logo, `/logo.svg`) | `/` |
| Home | `/#about` |
| Case Studies | `/#work` |
| Contact | `/contact.html` |

*Logo link alt text: "Oliver Bibby, home". The logo is dark navy with a blue full stop and works on white as it is. Keep `id="about"` on the hero and `id="work"` on the case study section, because the case study pages link to them. In the option files use `#about` and `#work`, or the links will open the current live homepage.*

### 1.3 Buttons

| Label | Link |
|---|---|
| Explore Case Studies | `#work` |
| Get in Touch | `/contact.html` |

*Text link on a case study, where one is needed: "Read the case study". For screen readers, include the title: "Read the case study: Work-based Learning".*

### 1.4 Client logos

**Label:** Trusted by leading organisations globally

| # | File | Alt text | On a white page |
|---|---|---|---|
| 1 | `/nestle.svg` | Nestlé | Brown, legible as it is |
| 2 | `/bupa.svg` | Bupa | Use this black file, not `/bupawhite.svg` |
| 3 | `/jeep.png` | Jeep | White file, needs darkening. Only 174px wide, keep it small |
| 4 | `/specsavers.svg` | Specsavers | Black text on white ovals. Do not darken: it becomes a solid blob |
| 5 | `/officeworks.svg` | Officeworks | White file, needs darkening |
| 6 | `/target.svg` | Target | White file, needs darkening |
| 7 | `/alfaromeo.svg` | Alfa Romeo | White file, needs darkening |
| 8 | `/logoao.png` | Victoria State Government, Education and Training | White file, needs darkening. The current alt text, "AO", is wrong |
| 9 | `/telstra.png` | Telstra | White and grey file, needs darkening |

*I tested `filter: brightness(0)` on white. It gives a clean result for every logo except Specsavers.*

### 1.5 Leadership copy

*This is the animation script made visible. Sources: `index.html:91-94` and the captions and chapter names in `src/hero/scenes.ts:28-34,51-63`. The block names Partnership, Blueprint and People are the animation’s own chapter names.*

**L1, opening statement**
Great digital systems don’t happen in a vacuum. They happen when clear project direction and empowered people move together.

**L2, Partnership**
My role goes far beyond the screen. I partner closely with leadership, product managers, project managers and developers, turning complex, competing priorities into a single, connected vision.

**L3, Blueprint**
I map out where we are today and forecast where we need to be tomorrow. By untangling current-state bottlenecks and architecting future-state blueprints, I establish the governance, design frameworks and best practices that allow enterprise platforms to scale seamlessly.

**L4, People**
True UX leadership isn’t just about designing systems. It’s about empowering and elevating the people who build them. I manage project direction and team growth hand-in-hand, mentoring and upskilling UX designers so everyone has the clarity, capability and confidence to deliver their best work.

### 1.6 Case studies

*In the client’s order, newest first. "Index line" is the short outcome for lists and tables. Show a figure only where one is given. Three projects have none, so do not leave an empty slot or fill it with a timeline.*

#### Ripple Extended Design System

- **Link:** `/work/ripple-system.html`
- **Client:** Victorian Department of Education
- **Role:** Design Lead
- **Year:** 2025
- **Problem:** A large selection of new systems had to be designed and built faster than was previously possible, without losing quality.
- **My role:** I led the selection and creation of the new frameworks, and defined and developed a reworked design system with support and feedback from the whole UX team.
- **Outcome:** UX designs and process flows moved from weeks and months to days, with governance in place to keep new systems consistent.
- **Index line:** UX designs and process flows moved from weeks and months to days.
- **Figure:** 2 weeks to 2 days
- **Figure label:** to map a registration and log-in process, per project
- **Image:** `/work/ripple/ripple1.jpg` (1920x1080)
- **Alt:** Angled layout of Victorian Department of Education screens built with Ripple Extended, including a log-in page, a review and submit step and a work experience form.

*Sources: client, role `work/ripple-system.html:65,70`; year `index.html:224` only (the case study page gives "3 Months"); problem `:93-96`; my role `:96,106-107`; governance `:130`; outcome and figure `:146-150`.*

#### The Connected Experience

- **Link:** `/work/connected-experience.html`
- **Client:** Victorian Department of Education
- **Role:** Design Strategy Lead
- **Year:** 2023–2024
- **Problem:** Principals, teaching staff and citizens were spending excessive time navigating a fragmented digital ecosystem, with applications developed in silos.
- **My role:** As Design Strategy Lead, I worked with designers, architects and product leads to turn discovery research and service blueprinting into future-state concepts.
- **Outcome:** A scalable, modular platform that brings data and services into a single experience. It is expected to significantly reduce administrative burden across Victoria’s schools.
- **Index line:** Data and services brought together in a single, intuitive experience.
- **Figure:** none
- **Image:** `/work/connected/Connected-Experience-1-Department-of-Education.jpg` (1280x640)
- **Alt:** Hand holding a phone that shows a personalised Department of Education dashboard, with a completed enrolment and a list of available services.

*Sources: client, role, year `work/connected-experience.html:65,70,75`; problem `:101`; my role `:109,114`; outcome `:114,127`. "Expected to" must stay: the page states it as a projection. Year differs from the homepage, which says 2024.*

*Image problem: the artwork contains a spelling mistake, "Make smarter descisions", to the left of the phone. At large sizes crop to the phone and hand (roughly the right-hand 30 per cent, x 890 to 1280). If a wide image is needed, use `/work/connected/Connected-Experience-2-Department-of-Education.jpg` with the alt text "Layered diagram showing separate data and service blocks brought together behind one Connected Experience layer." Some labels at its right edge are cut off in the artwork, so crop that side.*

#### Student Travel System

- **Link:** `/work/student-travel.html`
- **Client:** Victorian Department of Education
- **Role:** Experience Lead
- **Year:** 2024
- **Problem:** The legacy system was unstable during peak enrolment, hard to scale, and had problems that basic code updates could not resolve.
- **My role:** I joined at the Detailed Design stage to lead the transition from concept to capability, collaborating closely with the leadership team.
- **Outcome:** A resilient, scalable platform, designed to make applying for and managing school bus travel simpler for families across rural and regional Victoria.
- **Index line:** A resilient, scalable platform designed to replace an unstable legacy system.
- **Figure:** none
- **Image:** `/work/sts/sts1.jpg` (1920x1210)
- **Alt:** Student Travel System home page on desktop and mobile, with a smiling student in front of a school bus and log-in links for applicants, school staff and bus operators.

*Sources: client, role `work/student-travel.html:65,70`; year `index.html:268` only (the page gives "4 Months"); problem `:101-106`; my role `:111-115`; outcome `:93-96,129-130`. Make no launch claim: the page says "Scheduled for a statewide launch in June" with no year.*

*Image note: the artwork has a small typo in its menu, "Pre-eligibilltiy Check". It is hard to notice below about 1200px wide.*

#### Work-based Learning

- **Link:** `/work/work-based-learning.html`
- **Client:** Victorian Department of Education
- **Role:** Lead Product Designer
- **Year:** 2023
- **Problem:** Work experience across Victorian schools relied on fragmented, paper-based processes, with little visibility of student activity or at-risk workplaces.
- **My role:** I led the digital transformation, from an eight-week strategic discovery through to detailed design and usability testing.
- **Outcome:** Now live across Victoria, giving the Department first-of-its-kind data to support student safety and statewide policy forecasting.
- **Index line:** 200 schools onboarded within the first week of launch.
- **Figure:** 200 schools
- **Figure label:** onboarded within the first week of launch
- **Image:** `/work/wbl/wbl01.jpg` (1920x1080)
- **Alt:** Work Experience Portal shown on two phones and a laptop, with an attendance tracker, a log-in screen and a student profile.

*Sources: client, role `work/work-based-learning.html:65,70`; year `index.html:289` only (the page gives "3 Months"); problem `:93-97`; my role `:102,110-114`; outcome and figure `:129-133`. Do not use the quote at `:121-123`: it reads as a client endorsement but has no name.*

#### Target Sustainability

- **Link:** `/work/target-microsite.html`
- **Client:** Target Australia
- **Role:** Digital Design Lead, AJF Partnership
- **Year:** 2023
- **Problem:** With a huge spike in digital users, Target needed to show it was meeting customers’ need for better, deeper and more meaningful experiences.
- **My role:** As Digital Design Lead at AJF Partnership, I worked from data analysis and client workshops through to a design system that streamlined the build.
- **Outcome:** The Better Target microsite was developed and launched in just a couple of weeks, and met the needs of all stakeholders.
- **Index line:** A sustainability microsite developed and launched in a couple of weeks.
- **Figure:** none
- **Image:** `/work/comp/1.jpg` (1920x1080)
- **Alt:** Target website on a tablet, showing the Making Better Products page of the Better Target microsite.

*Sources: client, role, year `work/target-microsite.html:65,70,75`; agency `:93`; problem `:105-107`; my role `:118-126,190`; outcome `:203-205`. The current homepage uses `/brands.png`, the same picture at only 680x384. Use the larger file. "A couple of weeks" is not precise enough to set as a figure.*

### 1.7 Areas of expertise

- **Heading:** Architecting systems that scale
- **Intro:** Building digital infrastructure that bridges the gap between complex engineering, interface design and real-world business objectives.

| Title | Description | Pills (optional) |
|---|---|---|
| **Collaboration** | Bringing together users, executive stakeholders and engineering teams to co-design systems that are intuitive, accessible and high-performing. | Workshops, User Research |
| **Frameworks** | Defining robust design systems, governance and guidelines that align design and development cycles for ultimate consistency. | Design Systems, Governance |
| **Services** | Mapping service workflows and data layers to optimise transactions, lower operational cost and improve overall customer journeys. | Service Design, UX Strategy |

### 1.8 Principles

- **Heading:** Design with principles
- **Intro:** Great systems aren’t just built; they are nurtured. My philosophy centres on creating structures that remain useful and respectful over decades.

| # | Title | Description |
|---|---|---|
| 01 | **Integrity in Action** | Designing systems that present truth, respect data and empower direct human choice. |
| 02 | **Quiet Authority** | Using calm, intuitive visual flows that guide without demanding excessive user attention. |
| 03 | **Scalable Infrastructure** | Designing every system with its future growth and developer integration in mind. |

### 1.9 Quote

**Quote:** The role of a design leader is not just to negotiate challenges, but to architect collaborative spaces where organisational consensus is reached.

**Quote, second paragraph:** In systems design, this means crafting frameworks and guidelines that are as humanly resilient as they are technically sound.

**Attribution:** Oliver Bibby

*This is Oliver speaking, so do not style it like a client testimonial.*

### 1.10 Closing call to action

- **Heading:** Have a complex system challenge?
- **Body:** Whether you are launching a global design system, restructuring product architectures or looking for strategic leadership, let’s start a conversation.
- **Button:** Get in Touch

### 1.11 Footer

- **Name:** Oliver Bibby
- **Location:** Based in Melbourne, Australia.
- **Links:** Case Studies, Contact
- **Copyright:** © Oliver Bibby

*The current homepage has no footer. The location line comes from `contact.html:105-106`.*

---

## 2. Option A, "Statement"

*Reads as one argument, top to bottom. No images needed. No section labels above headings.*

### A1. Hero (`#about`)

- **H1:** Great digital systems don’t happen in a vacuum.
- **Supporting line:** They happen when clear project direction and empowered people move together.
- **Identity:** I’m Oliver Bibby.
- **Lede:** Melbourne-based experience leader connecting people, technology and strategy to create better digital experiences.
- **Primary button:** Explore Case Studies
- **Secondary button:** Get in Touch

*All four lines must show before scrolling at 375x812. The h1 depends on the supporting line, so keep them together. If space is short on mobile, drop the secondary button first.*

### A2. How I lead

- **H2:** My role goes far beyond the screen

Three blocks:

- **H3:** Partnership
- **Body:** As an Experience Lead, I partner closely with leadership, product managers, project managers and developers, turning complex, competing priorities into a single, connected vision.

- **H3:** Blueprint
- **Body:** *L3 (1.5), unchanged.*

- **H3:** People
- **Body:** *L4 (1.5), unchanged.*

### A3. Work index (`#work`)

- **H2:** Real problems, solved at scale

*Five text rows, each linking to its case study. Per row: title, client, role, year, index line. Do not add the separate figures: the index lines already carry the results.*

| Title | Client | Role | Year | Outcome |
|---|---|---|---|---|
| Ripple Extended Design System | Victorian Department of Education | Design Lead | 2025 | UX designs and process flows moved from weeks and months to days. |
| The Connected Experience | Victorian Department of Education | Design Strategy Lead | 2023–2024 | Data and services brought together in a single, intuitive experience. |
| Student Travel System | Victorian Department of Education | Experience Lead | 2024 | A resilient, scalable platform designed to replace an unstable legacy system. |
| Work-based Learning | Victorian Department of Education | Lead Product Designer | 2023 | 200 schools onboarded within the first week of launch. |
| Target Sustainability | Target Australia | Digital Design Lead, AJF Partnership | 2023 | A sustainability microsite developed and launched in a couple of weeks. |

### A4. Expertise

- *Heading, intro, titles and descriptions from 1.7. Leave out the pills.*

### A5. Principles

- *Heading, intro and three principles from 1.8, then the full quote from 1.9.*

### A6. Clients

- *Label and logos from 1.4.*

### A7. Contact

- **H2:** Let’s make something amazing.
- **Body:** Have a complex system challenge? Whether you are launching a global design system, restructuring product architectures or looking for strategic leadership, let’s start a conversation.
- **Button:** Get in Touch

### A8. Footer

- *From 1.11.*

---

## 3. Option B, "Evidence"

*The work comes first. Role, problem and outcome need as much visual weight as the image.*

### B1. Hero (`#about`)

- **H1:** Real problems, solved at scale
- **Identity:** I’m Oliver Bibby.
- **Lede:** Melbourne-based experience leader connecting people, technology and strategy to create better digital experiences.
- **Leadership line:** I manage project direction and team growth hand-in-hand.
- **Primary button:** Explore Case Studies
- **Secondary button:** Get in Touch

*Keep the hero short so the first case study shows at the bottom of a 1440x900 screen.*

### B2. Lead case study (`#work`)

- **H2:** Selected works

**Work-based Learning**, full entry from 1.6: title, client, role, year, problem, my role, outcome, figure and label, image, link.

*Labels for the three text lines in B2 and B3:* **The problem**, **My role**, **The outcome**

### B3. Four more case studies

*Full entries from 1.6, in this order. Only Ripple has a figure.*

1. Ripple Extended Design System
2. The Connected Experience
3. Student Travel System
4. Target Sustainability

### B4. Clients

- *Label and logos from 1.4.*

### B5. How I lead

- **H2:** How I lead
- **Intro:** *L1 (1.5), unchanged.*

Three blocks:

- **H3:** Partnership
- **Body:** *L2 (1.5), unchanged.*

- **H3:** Blueprint
- **Body:** *L3 (1.5), unchanged.*

- **H3:** People
- **Body:** True UX leadership isn’t just about designing systems. It’s about empowering and elevating the people who build them. I mentor and upskill UX designers so everyone has the clarity, capability and confidence to deliver their best work.

*The People block is shorter here because its middle sentence is already in the hero.*

- *Close the section with the quote from 1.9.*

### B6. Expertise

- *All of 1.7, including the pills.*

### B7. Principles

- *Heading, intro and three principles from 1.8.*

### B8. Contact

- **H2:** Let’s make something amazing.
- **Body:** Have a complex system challenge? Whether you are launching a global design system, restructuring product architectures or looking for strategic leadership, let’s start a conversation.
- **Button:** Get in Touch

### B9. Footer

- *From 1.11.*

---

## 4. Option C, "Executive profile"

*Each section has a short label for the left-hand grid column, plus an h2. The label is not a heading.*

### C1. Profile (`#about`)

- **H1:** I’m Oliver Bibby.
- **Lede:** Melbourne-based experience leader connecting people, technology and strategy to create better digital experiences.
- **Leadership line:** Great digital systems happen when clear project direction and empowered people move together.
- **Primary button:** Get in Touch
- **Secondary button:** Explore Case Studies

Profile facts:

| Label | Value |
|---|---|
| **Title** | Experience leader |
| **Based in** | Melbourne, Australia |
| **Focus** | UX strategy, service design, governance |

*Three facts only. Years of experience and team size are not on the site, so do not add them.*

### C2. Remit

- **Label:** Remit
- **H2:** Architecting systems that scale
- **Intro:** *L2 (1.5), unchanged.*
- *Then the three areas from 1.7, with pills as a plain list. Leave out the 1.7 intro.*

### C3. How I lead

- **Label:** How I lead
- **H2:** From current state to future state
- **Intro:** True UX leadership isn’t just about designing systems. It’s about empowering and elevating the people who build them.

Four blocks:

| H3 | Body |
|---|---|
| **Today** | I map out where we are today, untangling current-state bottlenecks. |
| **Tomorrow** | I forecast where we need to be tomorrow, architecting future-state blueprints. |
| **Governance** | I establish the governance, design frameworks and best practices that allow enterprise platforms to scale seamlessly. |
| **People** | I manage project direction and team growth hand-in-hand, mentoring and upskilling UX designers so everyone has the clarity, capability and confidence to deliver their best work. |

### C4. Outcomes (`#work`)

- **Label:** Outcomes
- **H2:** Real problems, solved at scale

Two figures. *These are the only two the case studies support, so design for a pair.*

| Figure | Label | Project |
|---|---|---|
| **200 schools** | onboarded within the first week of launch | Work-based Learning |
| **2 weeks to 2 days** | to map a registration and log-in process, per project | Ripple Extended Design System |

Then five engagements, in the order of 1.6. *Column headings:* **Engagement**, **Client**, **Role**, **Year**, **Problem**, **Outcome**

*Use the problem from 1.6 and the index line as the outcome. For Work-based Learning, use this outcome so the 200 schools figure is not repeated:* **Now live across Victoria, with first-of-its-kind data for student safety and policy forecasting.** *Small images are optional.*

### C5. Principles

- **Label:** Philosophy
- *Heading, intro and three principles from 1.8, then the full quote from 1.9.*

### C6. Clients

- **Label:** Clients
- **H2:** Trusted by leading organisations globally
- *Logos from 1.4.*

### C7. Contact

- **Label:** Contact
- **H2:** Have a complex system challenge?
- **Body:** Whether you are launching a global design system, restructuring product architectures or looking for strategic leadership, let’s start a conversation.
- **Second line:** I’m always available for a coffee to talk design systems, digital strategy or upskilling.
- **Button:** Get in Touch

### C8. Footer

- *From 1.11, with this line beside the name:* **Let’s make something amazing.**

---

## 5. Change log

### Reworded

| Original | New | Where | Reason |
|---|---|---|---|
| Oliver Bibby — Design Lead (page title) | Oliver Bibby \| Experience Leader | All | Matches the hero lede and the senior positioning |
| "...Design Lead specialising in UX strategy, product design, and design systems. Based in Melbourne, working globally." (meta) | Built from the hero lede | All | Same title everywhere; strategy ahead of craft |
| As an Experience Lead my role goes far beyond the screen. I partner closely... | A: first half becomes the heading, "As an Experience Lead" moves to the next sentence. B, C: "As an Experience Lead" dropped | All | Avoids repeating the title already in the hero |
| Because true UX leadership isn’t just about designing systems, it’s about... | True UX leadership isn’t just about designing systems. It’s about... | All | "Because" followed on from the previous scene. The two sentences are the client’s own caption wording |
| Great digital systems don’t happen in a vacuum. They happen when clear project direction... | Great digital systems happen when clear project direction... | C hero | One line, to suit a profile |
| I manage project direction and team growth hand-in-hand, mentoring and upskilling UX designers... | I mentor and upskill UX designers... | B, People | First half is used in the hero |
| By untangling current-state bottlenecks and architecting future-state blueprints, I establish the governance... | Split across Today, Tomorrow and Governance | C | Fits a four-part grid; same wording |
| complex engineering, beautiful interface design, and real-world business objectives | complex engineering, interface design and real-world business objectives | A, B | Less emphasis on visual craft |
| robust design systems, component libraries, and guidelines | robust design systems, governance and guidelines | All | Leadership over component detail. Governance is in the client’s own script |
| Figma Library (pill) | Governance | B, C | As above |
| Designing every component with its future growth... | Designing every system with its future growth... | All | As above |
| Selected Works (small tag) | Selected works (section heading) | B | The original heading is now the h1 |
| Real problems, solved at scale (section heading) | Same words, used as the h1 | B | Leads with results |
| Case study card descriptions | Problem, role and outcome lines | All | Two of the five cards had no description, and the others did not state a result |
| The Connected Experience, 2024 | 2023–2024 | All | Matches the case study page |
| — Oliver Bibby (quote) | Oliver Bibby | All | No em dash |
| centers, optimize | centres, optimise | All | Australian spelling |
| Commas before "and" in lists | Removed | All | The site used both styles; the hero lede has none |
| Alt text: Oliver Logo, AO, Nestle | Oliver Bibby, home; Victoria State Government, Education and Training; Nestlé | All | Accuracy |

### Moved

| Item | From | To |
|---|---|---|
| Four animation paragraphs | Hidden text | Visible in every option |
| "Let’s make something amazing." | Hero headline | Closing heading (A, B), footer line (C) |
| "I’m always available for a coffee..." | Contact page | Closing section (C), with "Design Systems" in lower case |
| "Based in Melbourne, Australia." | Contact page | Footer (all), profile facts (C) |

### Dropped

| Item | Reason |
|---|---|
| Hero animation, its controls and captions | Client request |
| Ripple: "A comprehensive visual language and digital infrastructure... scaling to hundreds of websites." | The case study says hundreds of components, not websites |
| Connected Experience: "Reimagining digital journeys for millions of citizens." | The case study describes school staff and families, with no number |
| Student Travel: "Streamlining transit application infrastructure for student services." | Replaced by the problem and outcome |
| Card tags (Case Study, UX Strategy, Service Design, Education, Campaign) | Mostly differ from the tags on the case study pages. Role is more useful here |
| Small tags "Areas of Expertise" and "Philosophy" | Not needed in A or B. "Philosophy" stays as a label in C |
| Expertise intro | C only, where the Partnership copy does the job |
| Expertise pills | A only, to keep it text-led |
| `/brands.png` | Replaced by a sharper copy of the same image |
| Principle numbers 01 to 03 | The three principles are not a sequence, so the numbers added nothing |

---

## 6. For the client to confirm

1. **Title.** The site uses Design Lead, Experience Lead and experience leader. The designs use "Experience leader".
2. **Scale claims.** Are "hundreds of websites" (Ripple) and "millions of citizens" (Connected Experience) correct? If so, they are worth putting back.
3. **Student Travel.** Has it launched, and when?
4. **Years.** 2025 for Ripple, 2024 for Student Travel and 2023 for Work-based Learning appear only on the homepage.
5. **Your part in Connected Experience.** The page describes what the team did. Is the "My role" line right?
6. **Clients.** Which were direct and which came through an agency? Is "Trusted by leading organisations globally" accurate, and may all nine logos be shown?
7. **Education logo.** The file reads "Education and Training", but the case study images use "Department of Education". Is there a current version?
8. **Work-based Learning quote.** Who said it? With a name and permission, it would be the strongest endorsement on the site.

Mistakes noticed outside the homepage, not changed:

- Artwork typos: "descisions" in the main Connected Experience image and "Pre-eligibilltiy" in the main Student Travel image.
- `work/ripple-system.html:8` has a search description about Telstra. `work/student-travel.html` describes a Victorian system as "National".
- `work/target-microsite.html:124`: a sentence stops partway ("previously only defined").
- Several spelling mistakes in the Ripple and Target case studies, such as "acccelerate", "signifcanlty" and "Priciples".
