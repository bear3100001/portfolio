/*
  About / CV content, shown at #/about (opened from the profile card).
*/
window.PROFILE = {
  title: "Khushi Arora",
  meta: "Architecture BSc, UCL",
  bio: [
    "I'm an Architecture BSc graduate from UCL, currently working across multidisciplinary projects at Populous. I combine creative thinking with a structured approach to delivery, whether coordinating design information, improving team processes or exploring how emerging technology can support better workflows.",
    "I enjoy turning complex processes into clear and practical systems that my team can use effectively. My approach is proactive and detail-focused, with an emphasis on accuracy and improvement in every task.",
  ],
  skills: ["Revit", "AutoCAD", "Rhino3D"],
  experience: [
    {
      dates: "09.2025 – Present",
      role: "Architectural Designer at Populous",
      text: "After independently creating ChatGPT workflows to solve operational problems in the delivery process, I was selected for a small internal cohort testing Claude within Revit. There I developed and adapted MCPs to optimise workflows and gave practical feedback to support wider company adoption. I also embedded Runway into the existing visualisation workflow, accelerating image generation and design iteration. Alongside this, I led the sanitaryware package for King Salman Stadium from RIBA Stage 2–4, coordinating requirements across disciplines into a technically resolved package.",
      tags: ["Revit", "Rhino", "Runway"],
    },
    {
      dates: "09.2024 – 06.2025",
      role: "Marketing for InterACT Festival",
      text: "Managed multiple creative deliverables against competing deadlines and team requirements, while leading visual branding and content development across digital and physical touchpoints to ensure consistency with the overall event strategy. During the event, monitored and reported on live progress, coordinating with teams to flag issues, communicate updates and support the smooth delivery of the programme.",
      tags: ["Branding", "Project Management", "Design"],
    },
    {
      dates: "07.2024 – 09.2024",
      role: "Product Team Analyst at Ecolibrium",
      text: "I collaboratively built an Excel forecast from historical website traffic and enquiry rates to estimate future lead volumes, showing the product team where website improvements would have most impact. I also proposed an interactive 3D feature to communicate the core product to clients, and took it from concept to delivery as a detailed Rhino3D model of the Data Centre System.",
      tags: ["Forecasting", "Analysis", "Web Dev"],
    },
  ],
};

/*
  Project content.

  Each project is linked to a drawing in the hero sentence through `id`
  (see data-project="…" in index.html). To add a project, replace one of the
  drafts below: give it a title, remove `draft: true`, and fill in the fields.
  Every field except `id` and `title` is optional.
*/
window.PROJECTS = [
  {
    /*
      A folio project: portfolio pages rebuilt as native layouts.
      A page is a list of rows. Each row has `cols` (a CSS grid template, desktop only),
      `align` (start | center | end | stretch), `spread` (push a cell's blocks to its top and bottom),
      `centreLast` (centre a cell's last block in the space left below the others)
      and `cells`, each cell a list of blocks:
        { img, alt, full?, vector?, hero?, fit?, fill?, narrow?, centre? }  image from assets/folio (<img>-l.jpg / -s.jpg);
                                     full = file shown in the full-screen view (e.g. an .svg);
                                     vector = show this .svg inline; hero = full width, revealed as you scroll;
                                     fit = as large as fits on one screen;
                                     fill = image fills its cell's height; narrow = centred at a reading width;
                                     centre = centred within its column
        { title, sub }      heading           { lead }        introductory paragraph
        { meta: [] }        small italic lines { date }        date line
        { body: [], cols?, wide? } paragraphs (cols: 2 sets them in two columns on desktop;
                            wide: true lets lines run the full width of the page)
        { caption }         italic caption    { legend: [] }  numbered key
      On phones every row becomes one column, read top to bottom.
      A section's first page also shows the section heading.
    */
    id: "selected-works",
    type: "folio",
    title: "Selected Works",
    meta: "Architecture · 2022 – Present",
    sections: [
      {
        title: "Populous",
        subtitle: "Stadium Project · RIBA Stage 2–4",
        pages: [
          {
            rows: [{ cells: [[{ compare: { night: "pop-lounge-night", day: "pop-lounge-day" }, mark: "© Populous", alt: "Stadium Project Royal Lounge", hero: true }]] }],
            caption: "Stadium Project: Royal Lounge",
            date: "Sept 2025 – Present",
          },
          {
            rows: [
              {
                cols: "0.75fr 1fr",
                align: "stretch",
                spread: true,
                cells: [
                  [{ img: "pop-changing-room", mark: "© Populous", alt: "Stadium Project Players' Changing Room render" }],
                  [
                    {
                      row: "1.5fr 1fr",
                      blocks: [
                        { img: "pop-locker-drawings", full: "pop-locker-drawings.svg", alt: "Locker elevation and section details, 1:10" },
                        { img: "pop-locker-axo", vector: true, alt: "Axonometric of the locker cubicle" },
                      ],
                    },
                    { body: ["The traditional locker design was adapted to subtly accommodate the required storage space for players while maintaining a clean and functional appearance. The design was also influenced by the project theme, taking inspiration from the concept of roots growing through soil. This idea was translated into the form and detailing of the locker, creating a connection between the overall theme and the user experience.", "The locker cubicle was developed in Revit through the creation of a detailed 3D model, allowing the design elements and spatial requirements to be accurately coordinated. The main locker structure was modelled using parametric families and assigned material properties, enabling components to be adjusted efficiently while maintaining design consistency. The internal storage requirements were integrated into the overall form of the cubicle rather than appearing as separate additions. The root-inspired elements were developed through the modelling of custom parametric families, using organic branching forms to create a visual connection between the locker structure and the project theme of natural growth and grounding."], cols: 2 },
                  ],
                ],
              },
            ],
            caption: "Stadium Project: Players' Changing Room",
            date: "Sept 2025 – Present",
          },
        ],
      },
      {
        title: "Maison Vestige",
        subtitle: "A Museum of Constructed Belonging · Year 3, UG03",
        pages: [
          {
            rows: [
              {
                cols: "minmax(0, 34em) 1fr",
                cells: [[
                  { meta: ["Year 3 Architecture BSc", "UG03 / Daniel Dream & Ifigenia Liangi", "Building Project (Rhino 3D / Adobe Suite / Blender)"] },
                  { date: "Jan 2025 – Jun 2025" },
                  { body: ["The project centres around the strained and complex relationship between immigrant workers and the French state, focusing on those whose contributions remain undocumented yet essential to the ongoing construction of Paris."] },
                ], []],
              },
              { cells: [[{ img: "mv-interior", alt: "Maison Vestige interior render", hero: true }]] },
            ],
            caption: "Third Year Building Project",
            date: "Jan 2025 – Jun 2025",
          },
          {
            rows: [
              {
                cols: "1fr minmax(220px, 17rem)",
                align: "center",
                cells: [
                  [{ img: "mv-section", alt: "Maison Vestige key section", zoneBox: [2000, 1384], zones: [
                    // Room outlines for the hover key: [x, y, width, height] on a 2000 x 1384 grid, in legend order
                    [1295, 960, 130, 172],
                    [1140, 948, 155, 184],
                    [985, 955, 120, 177],
                    [800, 800, 172, 332],
                    [560, 945, 235, 187],
                    [1330, 825, 100, 120],
                    [1105, 828, 225, 117],
                    [980, 828, 125, 117],
                    [540, 830, 255, 112],
                    [1331, 668, 115, 155],
                    [1105, 630, 180, 196],
                    [975, 630, 125, 196],
                    [1300, 400, 145, 190],
                    [1170, 430, 130, 180],
                    [1010, 440, 135, 150],
                  ] }],
                  [{ caption: "Key Section" }, { legend: [
                    "Building entrance", "Lift", "Entrance to courtyard", "Still life exhibition (courtyard)", "Garden",
                    "Secondary drawing room", "Drawing room and lifts", "Entrance to first floor", "Garden", "Resident study",
                    "Still life exhibition space (3)", "Still life exhibition space con.", "Observatory gallery", "Passage space next to lift", "Observatory space",
                  ] }],
                ],
              },
            ],
            date: "Jan 2025 – Jun 2025",
          },
          {
            rows: [
              { cells: [[{ img: "mv-street", alt: "Maison Vestige at night, street view", hero: true }]] },
              { cells: [[{ body: ["The design aims to create a space that honours the knowledge, labour, and lived experiences of these communities. Drawing directly from their methods of building, inhabiting, and navigating the city. It is shaped by an understanding that their presence is not peripheral but foundational, and that the city itself carries the imprint of their hands. Through architecture, the project seeks to acknowledge this presence and to give form to a history that has often gone unrecorded, proposing a site where visibility, memory, and participation converge in the built environment."], wide: true }]] },
            ],
          },
          {
            rows: [
              { cells: [[{ title: "Technical Investigation into Vernacular Construction" }]] },
              {
                cols: "1fr 1fr",
                align: "stretch",
                centreLast: true,
                cells: [
                  [
                    { img: "tiv-collages", alt: "Collage studies of salvaged roof structures" },
                    { img: "tiv-roof-detail", alt: "Roof joinery detail drawing" },
                  ],
                  [
                    { img: "tiv-sketches", alt: "Sketchbook studies: figurative pattern and joinery at human scale" },
                    { body: ["The building is constructed using materials salvaged from the restoration and maintenance of Paris' iconic landmarks. The Eiffel Tower has long stood as a symbol of French identity, while the recent and swift restoration of the Notre Dame Cathedral embodies the deep cultural value invested in preserving the city's architectural heritage. These monuments are routinely maintained through processes that generate significant amounts of waste material. Though some fragments are retained for study or exhibition, most are discarded.", "This project reclaims those discarded materials and assembles them in a different cultural vernacular. By incorporating fragments of these national symbols into a space that celebrates the histories of immigrant communities, the project challenges the hierarchies embedded within practices of preservation and authorship. It proposes a new architectural vernacular—one shaped by resourcefulness, memory, and belonging—where the act of reclamation becomes both a practical construction method and a symbolic gesture of resistance. Given the monumental scale of these structures, even the waste produced through their upkeep far exceeds what is required to realise this building. In doing so, the project transforms remnants of Paris' architectural legacy into carriers of overlooked histories, assembling them within a space that acknowledges those whose labour sustains the city yet whose stories remain largely unrecorded."] },
                  ],
                ],
              },
            ],
            date: "Jan 2025 – Jun 2025",
          },
          {
            rows: [{ cells: [[{ img: "mv-entrance", alt: "Entrance to the building at night", hero: true }]] }],
            caption: "Entrance to the building at night",
            date: "Jan 2025 – Jun 2025",
          },
        ],
      },
      {
        title: "Light After Dark",
        subtitle: "Reimagining the City · Year 3, UG03",
        pages: [
          {
            rows: [
              {
                cols: "minmax(0, 34em) 1fr",
                align: "stretch",
                cells: [
                  [
                    { meta: ["Year 3 Architecture BSc", "UG03 / Daniel Dream & Ifigenia Liangi", "Design Project (Rhino 3D / Adobe Suite / Blender / AutoCAD)"] },
                    { date: "Sep 2024 – Dec 2024" },
{ body: ["This project explores the significance of Diwali, also known as the festival of lights, which is traditionally celebrated after sunset. Diwali symbolises the victory of light over darkness, and the evening prayers emphasise the sacred nature of the night. The concept for this project was inspired by <i>“Architecture in the Dark”</i> by Jonathan Hill, where he challenges the common association of night with fear, suggesting instead that it can be a time for contemplation and sanctity. This idea aligns with the spirit of Diwali, where the night becomes a space for reflection and celebration. Through this project, the route from Trafalgar Square to Embankment is reimagined for the occasion, merging Indian and British cultures as a reflection of my identity through the synchronisation of two architectural languages.", "Along this route, an existing water gate by the bank of the Thames becomes a focal point for the project. Water gates are also a prevalent feature in Varanasi, the holy city of India, where they serve as both spiritual thresholds and points of arrival and departure along the Ganges. Reimagined for this context, the York watergate marks the symbolic conclusion of the Diwali procession and serves as a critical architectural gesture that anchors the project. Its redesign draws influence from traditional Indian architecture, referencing intricate structures like the Mahabat Maqbara Palace. Through the layering of form, ornament and material the structure becomes both physically and symbolically rich as the complexity reflects its significance. The iterative design process involved gradually introducing levels of articulation which echoes the craftmanship in traditional South Asian architecture. The gate celebrates complexity, identity and a cultural convergence in a space that bridges two histories."] },
                    { img: "lad-drawings", alt: "Exploded drawings of the stair and the watergate's ornament", centre: true },
                  ],
                  [{ img: "lad-render", alt: "The York watergate at night", fill: true }],
                ],
              },
            ],
            date: "Sep 2024 – Dec 2024",
          },
        ],
      },
    ],
  },
  {
    id: "schedule-assistant",
    title: "Schedule Assistant",
    meta: "ChatGPT Skill · Live · v1.0",
    summary:
      "An AI skill that turns a Finish Requirements workbook into a coded interior finishes schedule, matching every row against the live Product Index on SharePoint.",
    problem:
      "Finishes schedules are built by manually cross-referencing every requested finish against supplier data sheets. On a stadium-scale project this is slow and repetitive, and one wrong code carries through the whole package.",
    created:
      "A ChatGPT skill backed by a two-stage Python engine. The model is used only for judgement, and every decision is validated by the script before anything is written.",
    steps: [
      ["Fetch", "Downloads the latest Product Index from SharePoint, read-only."],
      ["Inspect", "Validates the requirements template and shortlists candidates per row."],
      ["Decide", "The model rules MATCH, NO MATCH or INPUT ERROR using fixed filter and ranking rules."],
      ["Build", "Checks those decisions and writes a coded schedule with alternatives."],
    ],
    note: "Available in two versions: one for ChatGPT on the web, and one that runs inside ChatGPT for Excel, building the schedule directly in your workbook.",
    tools: ["ChatGPT Skills", "Python", "openpyxl", "SharePoint", "Excel"],
    outcome:
      "Live across ChatGPT, Codex, the API and Atlas. Covers five finish categories (FL, LIN, PLS, PT, TRM) and runs end to end on demo data from a stadium project.",
    link: "https://github.com/bear3100001/chatgpt-plugins/tree/main/schedule-assistant",
    linkLabel: "Download skill",
  },
  {
    id: "consultant-door-sync",
    title: "Consultant Door Sync",
    meta: "ChatGPT Skill · Beta · v0.1",
    summary:
      "An AI skill that overlays a consultant's door plan on the Revit door plan, matches each marker to the right door, and writes the data into an Ideate BIMLink export ready to import back into Revit.",
    problem:
      "On a stadium, the security consultant marks door requirements on their own drawings. Every marker then has to be read, matched to a door and typed into Revit parameters by hand.",
    created:
      "A ChatGPT skill with a computer-vision pipeline that reads both drawings, aligns them and maps the consultant's legend onto door parameters.",
    steps: [
      ["Overlay", "Lines the consultant's plan up with the Revit plan."],
      ["Match", "Links each consultant symbol to the nearest door."],
      ["Legend", "Translates each symbol into door data."],
      ["Output", "Fills in the BIMLink export, ready to import into Revit, with unclear doors highlighted."],
    ],
    tools: ["ChatGPT Skills", "Python", "Ideate BIMLink", "Revit"],
    outcome:
      "The export keeps its IDs, headers and structure, so it imports straight back into Revit. Nothing is inferred: conflicts are flagged, never guessed. It works for fire, access and acoustic consultants too.",
    link: "https://github.com/bear3100001/chatgpt-plugins/tree/main/consultant-door-sync",
    linkLabel: "Download skill",
  },
  {
    id: "project-04",
    title: "Psychic Hotline",
    meta: "Interactive game · MachGen · Hackathon",
    summary:
      "A late-night public-access TV show where you call Madame Stella, ask a question and choose a tarot card. Each card opens its own world, with a story, soundtrack and scenes you steer as it plays.",
    problem:
      "Real-time AI video is usually shown as a single prompt and a single clip. The hackathon asked for video that generates faster than it plays, which a person can change while it is happening.",
    created:
      "A browser game in which every scene starts from the last frame of the clip on screen, so the story stays continuous while the caller steers where it goes next.",
    steps: [
      ["Call in", "Type a question to Madame Stella. It becomes the question each world asks."],
      ["Choose", "Pick from a five-card spread; the camera sweeps round the table to the card."],
      ["Step inside", "Each card is its own world, with its own story, art style and score."],
      ["Steer", "Choose where the story goes next while it plays, then return to the table."],
    ],
    note: "This web version plays the pre-made MachGen clips. The live version generates each scene during the show.",
    tools: ["MachGen", "MiniMax video", "Nano Banana", "ElevenLabs", "JavaScript", "Python"],
    link: "psychic-hotline/",
    linkLabel: "Play the game",
  },
];
