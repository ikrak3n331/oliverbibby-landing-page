# Homepage redesign: project brief

## 1. Goal and audiences

Design three white, professional homepages that present Oliver Bibby as a senior UX leader: someone who sets direction, works with executives and grows teams. The client likes the current content, so it stays, reordered to put leadership first.

| Audience | From the first screen | By the end of the page |
|---|---|---|
| Hiring executives | He leads people and strategy, at a senior level | How he leads, what changed as a result, how to reach him |
| Recruiters | Name, title, Melbourne | Roles held, sectors and clients, which case study to forward |
| Prospective clients | He takes on complex, organisation-wide problems | He has solved one like theirs, and what working with him involves |

## 2. Scope

**In:** three static homepage designs, `designs/option-*.html`, with real copy and working links.

**Out:** the hero animation, its controls and sound; case study and contact pages; changes to live site files; deployment.

**Constraints**
- The animation script (`index.html:91-94`) becomes visible page content in every option.
- Lead with leadership, strategy, outcomes and team growth. Component libraries and Figma can be mentioned but never headline.
- No portrait exists in the repo. Do not generate one or leave a placeholder for one.
- Seven of the nine logos are white and vanish on white: Bupa, Jeep, Officeworks, Target, Alfa Romeo, Victorian Government, Telstra. Nestlé already works. Specsavers is black text on white ovals, so a blanket "make it black" filter turns it into a solid blob.
- Case study pages link back to `/#about` and `/#work`. Keep both ids.
- `#0066FF` text passes AA on white (4.83:1) but fails on greys darker than about `#F6F7F9`.

## 3. The three options

**A. Statement.** *Bet: senior leaders are hired for how they think, so his point of view comes first and each project backs it up in one line.*
- Order: statement, how I lead, work index (five text rows: project, role, year, outcome), expertise, principles, clients, contact.
- Best for: executives and referrals who will read.
- Trade-off: depends entirely on the writing, and shows the least of the work.

**B. Evidence.** *Bet: leaders are trusted on results, so show the problem and what changed before any philosophy.*
- Order: short introduction, lead case study, four more case studies, clients, how I lead, expertise, principles, contact.
- Lead with Work-based Learning, which has the strongest result, not Ripple, which is a design system.
- Best for: recruiters, and clients with a similar problem.
- Trade-off: the images are all interface screens, so it can slip into looking like a product designer's portfolio. Role, problem and outcome must carry as much weight as the image. Four of the five projects are for one client, the Department of Education.

**C. Executive profile.** *Bet: senior appointments are made against a remit, so set out what he is responsible for, how he runs it and what it delivered.*
- Order: profile summary, remit (the three expertise areas), how I lead, outcomes by engagement, principles, clients, contact.
- Best for: hiring panels comparing candidates, and forwarding.
- Trade-off: the most formal and least personal. A side-by-side table also exposes gaps, such as five different job titles and missing results.

| | A | B | C |
|---|---|---|---|
| First thing seen | A sentence | A project | A profile |
| Work shown as | Text index | Large images | Structured table or grid |
| Images | None or minimal | Dominant | Small, supporting |
| Layout | One column, large type | Full-width bands | Multi-column grid with section labels |

A and C are both text-led and most at risk of converging. A has no tables or cards; C has no oversized statement.

## 4. Acceptance criteria

Tested on the local dev server (`npm run dev`), in each option.

1. Page background is `#FFFFFF`. Tints are allowed for secondary areas only; no dark sections.
2. At 1440x900 and 375x812, before scrolling, the page shows his name, a leadership title and a statement about leading people or direction. It does not mention tools or components.
3. All four ideas in the animation script are visible: clear direction and empowered people; partnering with leadership; current state to future state with governance; mentoring and growing designers.
4. Present: introduction, client logos, three expertise areas, five case studies, three principles, Oliver's quote, contact prompt, navigation (Home, Case Studies, Contact). Anything cut or reworded is listed with a reason in the handover note.
5. Every fact and figure traces to a line in the repo. Projections stay projections ("expected to"). No placeholder text.
6. Claims in section 5 marked **hold** do not appear.
7. All five case study links, the contact links and all in-page links work. Nothing links to `work/advertising.html` or `work/template.html`.
8. No horizontal scroll, clipped text or overlap at 1440, 768 and 375.
9. Contrast meets WCAG 2.2 AA: 4.5:1 for text, 3:1 for large text, controls and focus indicators.
10. Everything interactive is reachable by keyboard in a logical order, with a visible focus style that sticky elements do not cover. Targets are at least 24x24px.
11. One `h1`; no skipped heading levels; header, nav, main and footer landmarks; useful alt text.
12. No canvas, sound or autoplay. The logo row is static, not a marquee. With reduced motion on, nothing moves; with JavaScript off, all content is visible.
13. All nine logos are legible on white and similar in visual weight. `logoao.png` has correct alt text (it is the Victorian Government education logo, currently "AO").
14. In greyscale at 200px wide, the three options can be told apart by structure alone.
15. No portrait, stock photo or generated image.

## 5. Risks and open questions for the client

Until answered, the designs follow the interim rule.

1. **Which title should lead?** "Design Lead" (`index.html:7,9`), "experience leader" (`:81`), "Experience Lead" (`:92`). Case studies add "Design Strategy Lead", "Lead Product Designer" and "Digital Design Lead". *Interim: "Experience leader"; case studies keep the role they state.*
2. **Can you support two scale claims?** Ripple "scaling to hundreds of websites" (`index.html:228`), though its case study says hundreds of components (`ripple-system.html:120`). Connected Experience "for millions of citizens" (`index.html:250`), though its case study describes school staff and families (`connected-experience.html:93`). *Hold both.*
3. **Has Student Travel launched?** The page says "Scheduled for a statewide launch in June" (`student-travel.html:127`), while its own screenshot says it is "being gradually rolled out". *Hold any launch claim.*
4. **Are there results for Connected Experience, Student Travel and Target?** Only two projects have measured results: 200 schools onboarded in the first week (`work-based-learning.html:129`), and mapping a registration and login process cut from two weeks to two days per project (`ripple-system.html:147-150`). *Interim: describe what changed, without numbers.*
5. **Is the Telstra page real?** `work/advertising.html` is in the site build (`vite.config.ts`) but not linked from the homepage. It has grey boxes for images, a link to a missing page (`:156`) and strong figures ("dropped by 60%", `:121`). *Hold all its claims; the Telstra logo stays.*
6. **Were the logo clients direct or through an agency, and may you show them?** The label is "Trusted by leading organisations globally" (`index.html:101`), but the Target work was done at AJF Partnership (`target-microsite.html:93`). The Victorian logo also reads "Education and Training", while the site says "Department of Education". *Interim label: "Organisations I have worked with".*
7. **Can "Let's make something amazing" (`index.html:78`) leave the headline?** It takes the space the leadership message needs. *Interim: may be moved or dropped.*
8. **Who said the Work-based Learning quote?** It reads as a client endorsement but has no name (`work-based-learning.html:121-123`). *Hold.*
9. **Can you supply years of experience, team sizes led and a LinkedIn link?** None are on the site, and the contact form is the only way to reach you. *Interim: leave out, no placeholders.*
