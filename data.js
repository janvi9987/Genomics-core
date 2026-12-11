/* =========================================================================
   OGI GENOMICS CORE — SITE DATA
   Edit this file to update prices, contacts, links and assistant answers.
   You do not need to touch index.html / app.js / styles.css for content edits.
   ========================================================================= */

window.SITE = {
  /* Where people go to order, schedule instruments and enter fund numbers. */
  orderUrl: "https://researchcores-stage.mgb.org/ogi/services",

  email: "ogicore@meei.harvard.edu",
  mainPhone: "+1 617-523-7900",
  address: ["243 Charles Street", "8th floor · Lab: Room 830 · Drop-off: Room 822", "Boston, MA 02114"],
  hours: "Monday–Friday, 9:00 AM – 4:30 PM",

  /* Sanger cutoffs: received by this time -> results this many business days later */
  sangerCutoffs: [
    { label: "9:00 AM", min: 540, days: 1 },
    { label: "4:00 PM", min: 960, days: 2 }
  ],
  /* Drop-off deadlines for every service (from the core's drop-off deadline flyer).
     days: 0=Sun..6=Sat · nth: which weeks of the month (1st, 2nd...) · cut: minutes after midnight */
  schedules: [
    { id: "sanger", n: "Sanger", c: "b", rule: "Drop off by 9 AM: results next business day<br>Drop off by 4 PM: results after 1 business day", sanger: true, page: "sanger" },
    { id: "amplicon", n: "Amplicon", c: "g", rule: "Every Tuesday by 11:00 AM", days: [2], cut: 660, t: "11:00 AM", page: "libprep" },
    { id: "wgs", n: "WGS", c: "o", rule: "1st and 3rd Monday by 11:00 AM", days: [1], nth: [1, 3], cut: 660, t: "11:00 AM", page: "libprep" },
    { id: "rnaseq", n: "RNA-seq", c: "t", rule: "2nd and 4th Monday by 11:00 AM", days: [1], nth: [2, 4], cut: 660, t: "11:00 AM", page: "libprep" },
    { id: "seqonly", n: "Sequencing only", c: "p", rule: "Anytime", anytime: true, page: "seqonly" }
  ],
  dropoff: [
    { n: "Location 1: Room 822, 8th floor", addr: "Mass Eye and Ear, 243 Charles Street", tips: ["Elevators are at the back of Mass Eye and Ear.", "Review the submission guidelines before dropping off, to avoid delays.", "Include a hard copy of your submission.", "No loose tubes. Extra sample bags are on the rolling cart beside the freezer.", "To meet us and see the facility, visit Room 830."] },
    { n: "Location 2: Room 364, 3rd floor", addr: "Schepens Eye Research Institute, 20 Staniford Street", tips: ["Take the elevators to the 3rd floor.", "Review the submission guidelines before dropping off, to avoid delays.", "Include a hard copy of your submission.", "No loose tubes. Use a bag or a plate."] }
  ],

  /* Days the core is closed (YYYY-MM-DD). Edit to match the MGB holiday calendar. */
  holidays: ["2026-12-25", "2027-01-01", "2027-01-18", "2027-02-15", "2027-04-19", "2027-05-31", "2027-06-18", "2027-07-05", "2027-09-06", "2027-11-25", "2027-11-26", "2027-12-24"],

  staff: [
    { name: "Hilary Scott, PhD", role: "Core Director", email: "hilary_scott@meei.harvard.edu", phone: "+1 617-523-7900 x36441", room: "Room 830" },
    { name: "Janvi Manish Shah", role: "Senior Research Technologist", email: "jshah14@mgh.harvard.edu", phone: "", room: "Room 830" }
  ],

  bioinformatics: { name: "Sudeep Mehrotra", role: "Senior Bioinformaticist, MEEI Bioinformatics Center (MBC)", email: "sudeep_mehrotra@meei.harvard.edu" },

  acknowledgement: "Sequencing and analysis were provided by the Ocular Genomics Institute (OGI) Genomics Core and was funded by the NIH National Eye Institute Core Grant P30EY014104.",

  youtubeSBS: "https://www.youtube.com/embed/EDVKxSNdSic",

  /* Price tiers: [MGB, External Academic, External Industry]. null = not offered / contact core */
  tiers: ["MGB", "External Academic", "External Industry"],

  prices: [
    // ---- Sample processing
    { cat: "Sample Processing", id: "dna-blood", name: "DNA extraction from whole blood", unit: "sample", p: [53, 73, 80] },
    { cat: "Sample Processing", id: "rna-pax", name: "RNA extraction from PAXgene tubes (tubes not provided)", unit: "sample", p: [66, 90, 100] },
    { cat: "Sample Processing", id: "plasma", name: "Plasma or serum isolation from whole blood", unit: "sample", p: [16, 22, 25] },
    { cat: "Sample Processing", id: "buffy", name: "Buffy coat collection", unit: "sample", p: [27, 37, 41] },
    { cat: "Sample Processing", id: "retrieval", name: "Sample request / retrieval (with study investigator authorization)", unit: "sample", p: [10, 14.4, null] },

    // ---- Sanger
    { cat: "Sanger Sequencing", id: "sanger", name: "Sanger sequencing", unit: "sample", p: [3.99, 5.75, 6.30] },
    { cat: "Sanger Sequencing", id: "sanger-plate", name: "Sanger sequencing, high-throughput (96-well plate)", unit: "plate", p: [330, 475.2, 521.4] },
    { cat: "Sanger Sequencing", id: "sanger-diff", name: "Sanger sequencing, difficult template", unit: "sample", p: [4.85, 6.98, 7.71] },
    { cat: "Sanger Sequencing", id: "sanger-diff-plate", name: "Sanger sequencing, high-throughput difficult template (96-well plate)", unit: "plate", p: [390, 561.6, 620.1] },

    // ---- Library prep
    { cat: "Library Preparation", id: "lib-amp", name: "Amplicon library prep (180–240 bp)", unit: "sample", p: [71.5, 98, 109] },
    { cat: "Library Preparation", id: "lib-ampfrag", name: "Amplicon library prep with fragmentation (>400 bp)", unit: "sample", p: [74.1, 102, 113] },
    { cat: "Library Preparation", id: "lib-plasmid", name: "Whole plasmid library prep", unit: "sample", p: [82.9, 114, 126] },
    { cat: "Library Preparation", id: "lib-rna-polya", name: "Directional RNA library prep, poly(A) enrichment", unit: "sample", p: [109.6, 151, 166] },
    { cat: "Library Preparation", id: "lib-rna-rrna", name: "Directional RNA library prep, rRNA depletion", unit: "sample", p: [110.7, 152, 168] },
    { cat: "Library Preparation", id: "gedi", name: "GEDi panel library prep + sequencing (6-sample minimum)", unit: "sample", p: [743.6, 1020, 1126], min: 6 },
    { cat: "Library Preparation", id: "wgs", name: "Whole genome sequencing, library prep + sequencing (24-sample minimum)", unit: "sample", p: [847, 1161, 1282], min: 24 },
    { cat: "Library Preparation", id: "postqc", name: "Post-library QC (TapeStation + Qubit)", unit: "sample", p: [18, 25, 28] },

    // ---- MiSeq (per flow cell)
    { cat: "MiSeq", id: "mi-nano-300", name: "MiSeq Nano v2 · 300 cycles", unit: "flow cell", p: [509, 666, 736], fc: "Nano v2", cycles: 300 },
    { cat: "MiSeq", id: "mi-nano-500", name: "MiSeq Nano v2 · 500 cycles", unit: "flow cell", p: [606, 794, 876], fc: "Nano v2", cycles: 500 },
    { cat: "MiSeq", id: "mi-micro-300", name: "MiSeq Micro v2 · 300 cycles", unit: "flow cell", p: [713, 933, 1030], fc: "Micro v2", cycles: 300 },
    { cat: "MiSeq", id: "mi-v2-50", name: "MiSeq v2 · 50 cycles", unit: "flow cell", p: [1196, 1566, 1729], fc: "v2", cycles: 50 },
    { cat: "MiSeq", id: "mi-v2-300", name: "MiSeq v2 · 300 cycles", unit: "flow cell", p: [1466, 2011, 2220], fc: "v2", cycles: 300 },
    { cat: "MiSeq", id: "mi-v2-500", name: "MiSeq v2 · 500 cycles", unit: "flow cell", p: [1658, 2274, 2511], fc: "v2", cycles: 500 },
    { cat: "MiSeq", id: "mi-v3-150", name: "MiSeq v3 · 150 cycles", unit: "flow cell", p: [1283, 1759, 1942], fc: "v3", cycles: 150 },
    { cat: "MiSeq", id: "mi-v3-600", name: "MiSeq v3 · 600 cycles", unit: "flow cell", p: [2141, 2937, 3243], fc: "v3", cycles: 600 },

    // ---- NovaSeq 6000 (per flow cell)
    { cat: "NovaSeq 6000", id: "nv-sp-100", name: "NovaSeq SP · 100 cycles", unit: "flow cell", p: [2892, 3965, 4378], fc: "SP", cycles: 100 },
    { cat: "NovaSeq 6000", id: "nv-sp-200", name: "NovaSeq SP · 200 cycles", unit: "flow cell", p: [3794, 5203, 5745], fc: "SP", cycles: 200 },
    { cat: "NovaSeq 6000", id: "nv-sp-300", name: "NovaSeq SP · 300 cycles", unit: "flow cell", p: [4199, 5758, 6358], fc: "SP", cycles: 300 },
    { cat: "NovaSeq 6000", id: "nv-sp-500", name: "NovaSeq SP · 500 cycles", unit: "flow cell", p: [5893, 8082, 8923], fc: "SP", cycles: 500 },
    { cat: "NovaSeq 6000", id: "nv-s1-100", name: "NovaSeq S1 · 100 cycles", unit: "flow cell", p: [5069, 6952, 7676], fc: "S1", cycles: 100 },
    { cat: "NovaSeq 6000", id: "nv-s1-200", name: "NovaSeq S1 · 200 cycles", unit: "flow cell", p: [6407, 8787, 9702], fc: "S1", cycles: 200 },
    { cat: "NovaSeq 6000", id: "nv-s1-300", name: "NovaSeq S1 · 300 cycles", unit: "flow cell", p: [6998, 9597, 10597], fc: "S1", cycles: 300 },
    { cat: "NovaSeq 6000", id: "nv-s2-100", name: "NovaSeq S2 · 100 cycles", unit: "flow cell", p: [9349, 12822, 14157], fc: "S2", cycles: 100 },
    { cat: "NovaSeq 6000", id: "nv-s2-200", name: "NovaSeq S2 · 200 cycles", unit: "flow cell", p: [11669, 16004, 17671], fc: "S2", cycles: 200 },
    { cat: "NovaSeq 6000", id: "nv-s2-300", name: "NovaSeq S2 · 300 cycles", unit: "flow cell", p: [12586, 17261, 19059], fc: "S2", cycles: 300 },
    { cat: "NovaSeq 6000", id: "nv-s4-35", name: "NovaSeq S4 · 35 cycles", unit: "flow cell", p: [12573, 17243, 19039], fc: "S4", cycles: 35 },
    { cat: "NovaSeq 6000", id: "nv-s4-200", name: "NovaSeq S4 · 200 cycles", unit: "flow cell", p: [16959, 23258, 25681], fc: "S4", cycles: 200 },
    { cat: "NovaSeq 6000", id: "nv-s4-300", name: "NovaSeq S4 · 300 cycles", unit: "flow cell", p: [18947, 25984, 28691], fc: "S4", cycles: 300 }
  ],

  /* Output per flow cell, in millions. Lower bound is used for recommendations. */
  flowcells: [
    { inst: "MiSeq", fc: "Nano v2", se: [1, 1], pe: [2, 2] },
    { inst: "MiSeq", fc: "Micro v2", se: [4, 4], pe: [8, 8] },
    { inst: "MiSeq", fc: "v2", se: [12, 15], pe: [24, 30] },
    { inst: "MiSeq", fc: "v3", se: [22, 25], pe: [44, 50] },
    { inst: "NovaSeq 6000", fc: "SP", se: [650, 800], pe: [1300, 1600] },
    { inst: "NovaSeq 6000", fc: "S1", se: [1300, 1600], pe: [2600, 3200] },
    { inst: "NovaSeq 6000", fc: "S2", se: [3300, 4100], pe: [6600, 8200] },
    { inst: "NovaSeq 6000", fc: "S4", se: [8000, 10000], pe: [16000, 20000] }
  ],

  sangerTemplates: [
    { t: "PCR product < 500 bp", ng: "20 ng" },
    { t: "PCR product 500–1000 bp", ng: "50 ng" },
    { t: "PCR product 1000–2000 bp", ng: "80 ng" },
    { t: "PCR product > 2000 bp", ng: "100 ng" },
    { t: "Double-stranded plasmid < 5 kb", ng: "300 ng" },
    { t: "Double-stranded plasmid 5–10 kb", ng: "750 ng" },
    { t: "Double-stranded plasmid > 10 kb", ng: "1 µg" },
    { t: "Single-stranded plasmid", ng: "50–200 ng" },
    { t: "Cosmid, BAC", ng: "4 µg" },
    { t: "Bacterial genomic DNA", ng: "2–5 µg" }
  ],

  libraryReqs: [
    { app: "Amplicons", min: "None", kit: "NEB Ultra II DNA", mat: "150 ng – 1 µg", vol: "20 µL", insert: "≤ 280 bp", idx: "480" },
    { app: "Amplicons (fragmented)", min: "None", kit: "NEB Ultra II FS DNA", mat: "100 ng – 1 µg", vol: "20 µL", insert: "> 400 bp", idx: "480" },
    { app: "Whole genome (WGS)", min: "24", kit: "KAPA HyperPrep PCR-free", mat: "2–4 µg", vol: "50–100 µL", insert: "—", idx: "96" },
    { app: "RNA", min: "None", kit: "NEB Ultra II Directional (poly(A) or rRNA depletion)", mat: "850 ng", vol: "50 µL", insert: "—", idx: "480" },
    { app: "Plasmid", min: "None", kit: "NEB Ultra II FS DNA", mat: "100–500 ng", vol: "20 µL", insert: "1–15 kb", idx: "480" },
    { app: "GEDi panel", min: "6", kit: "Agilent SureSelect XT", mat: "5 µg", vol: "100 µL", insert: "—", idx: "96" }
  ],

  screentapes: [
    { tape: "Genomic DNA", kind: "DNA", lo: 200, hi: 60000, sens: "0.5 ng/µL", qr: "10–100 ng/µL", vol: "1 µL" },
    { tape: "D1000", kind: "DNA", lo: 35, hi: 1000, sens: "0.1 ng/µL", qr: "0.1–50 ng/µL", vol: "1 µL" },
    { tape: "HS D1000", kind: "DNA", lo: 36, hi: 1000, sens: "5 pg/µL", qr: "10–1000 pg/µL", vol: "2 µL", hs: true },
    { tape: "D5000", kind: "DNA", lo: 100, hi: 5000, sens: "0.1 ng/µL", qr: "0.1–50 ng/µL", vol: "1 µL" },
    { tape: "HS D5000", kind: "DNA", lo: 100, hi: 5000, sens: "5 pg/µL", qr: "10–1000 pg/µL", vol: "2 µL", hs: true },
    { tape: "RNA", kind: "RNA", sens: "5 ng/µL", qr: "25–500 ng/µL", vol: "1 µL" },
    { tape: "HS RNA", kind: "RNA", sens: "100 pg/µL", qr: "500–10000 pg/µL", vol: "1 µL", hs: true }
  ],

  instruments: [
    { name: "SeqStudio Flex 24", img: "img/inst/seqstudio.jpg", art: "sanger", group: "Sequencing", mode: "Staff-run", icon: "sanger", text: "Applied Biosystems capillary genetic analyzer for Sanger sequencing and fragment analysis: 24 capillaries and four-plate capacity with continuous loading.", link: "https://www.thermofisher.com" },
    { name: "Illumina MiSeq", img: "img/inst/miseq.jpg", art: "seqSmall", group: "Sequencing", mode: "Staff-run", icon: "seq", text: "Benchtop short-read sequencer for amplicons, plasmids, small panels and pilot runs. Nano, Micro, v2 and v3 kits.", link: "https://www.illumina.com" },
    { name: "Illumina NovaSeq 6000", img: "img/inst/novaseq.jpg", art: "seqBig", group: "Sequencing", mode: "Staff-run", icon: "seq", text: "High-output sequencer for WGS, RNA-seq and large pooled projects. SP, S1, S2 and S4 flow cells. Flow cells are ordered at submission; allow about one week for shipping.", link: "https://www.illumina.com" },
    { name: "Illumina DRAGEN v4", img: "img/inst/dragen.jpg", art: "chip", group: "Data Analysis", mode: "Staff-run", icon: "chip", text: "Hardware-accelerated (FPGA) secondary analysis: BCL conversion, alignment, duplicate marking and variant calling. Pipelines include WGS, DNA/RNA amplicon, RNA and scRNA, methylation, metagenomics, TSO 500 ctDNA, imputation and scATAC-seq.", link: "https://www.illumina.com" },
    { name: "QIAsymphony SP/AS", img: "img/inst/qiasymphony.jpg", art: "robot", group: "Automation", mode: "Staff-run", icon: "robot", text: "Automated purification of genomic DNA, cell-free DNA and RNA from blood, tissue or buccal samples, integrated with our Progeny LIMS for sample traceability.", link: "https://www.qiagen.com" },
    { name: "Agilent Bravo NGS Workstation", img: "img/inst/bravo.jpg", art: "robot", group: "Automation", mode: "Staff-run", icon: "robot", text: "Automated liquid handler configured for NGS library prep and target enrichment.", link: "https://www.agilent.com" },
    { name: "Agilent TapeStation 4200", img: "img/inst/tapestation.jpg", art: "tape", group: "Nucleic Acid Analysis", mode: "Self-service or staff-run", icon: "tape", text: "Automated electrophoresis for size, quantity and integrity (DIN/RIN) of DNA and RNA, up to 96 samples. Fees are per sample with all reagents included.", link: "https://www.agilent.com" },
    { name: "Thermo Varioskan LUX", img: "img/inst/varioskan.jpg", art: "plate", group: "Nucleic Acid Analysis", mode: "Self-service", icon: "plate", text: "Multimode microplate reader: absorbance, fluorescence (incl. FRET), luminescence, AlphaScreen/AlphaLISA and TRF/TR-FRET.", link: "https://www.thermofisher.com" },
    { name: "NanoDrop 8000", img: "img/inst/nanodrop.jpg", art: "drop", group: "Nucleic Acid Analysis", mode: "Self-service", icon: "drop", text: "UV-Vis spectrophotometer that measures 8 samples in under 20 seconds and flags common contaminants.", link: "https://www.thermofisher.com" },
    { name: "Qubit 4.0 Fluorometer", img: "img/inst/qubit.jpg", art: "qubit", group: "Nucleic Acid Analysis", mode: "Self-service", icon: "drop", text: "Dye-based quantification of dsDNA, ssDNA, RNA or protein, accurate at very low amounts.", link: "https://www.thermofisher.com" },
    { name: "Covaris LE220-plus", img: "img/inst/covaris.jpg", art: "wave", group: "Sample Preparation", mode: "Self-service or staff-run", icon: "wave", text: "Adaptive Focused Acoustics shearing of nucleic acids (nucleic acids only), 1–96 samples per batch, programmable sizes of about 175–550 bp. Maximum 5 µg DNA.", link: "https://www.covaris.com/le220-plus-focused-ultrasonicator-500569" },
    { name: "Sage PippinHT", img: "img/inst/pippin.jpg", art: "gel", group: "Sample Preparation", mode: "Self-service or staff-run", icon: "gel", text: "Automated pulsed-field DNA size selection for library construction, up to 24 samples per run.", link: "https://sagescience.com" },
    { name: "Agilent AriaMx Real-Time PCR", img: "img/inst/ariamx.jpg", art: "pcr", group: "Thermocyclers", mode: "Self-service", icon: "pcr", text: "Integrated qPCR system compatible with SYBR Green, EvaGreen and TaqMan chemistries.", link: "https://www.agilent.com" },
    { name: "Thermocycler bank", img: "img/inst/thermocyclers.jpg", art: "pcr", group: "Thermocyclers", mode: "Self-service", icon: "pcr", text: "Bio-Rad T100 (×6), Bio-Rad C1000 Touch and Agilent SureCycler 8800. First come, first served; check compatible consumables when planning.", link: "" }
  ]
};

/* =========================================================================
   ASSISTANT KNOWLEDGE BASE
   Each entry: keywords (any match scores), answer (HTML allowed), optional
   "go" (section to open) and "chips" (follow-up questions).
   ========================================================================= */
window.KB = [
  { k: ["hours", "open", "drop off", "dropoff", "drop-off", "when", "accept", "time"], q: "When can I drop off samples?",
    a: "The core accepts samples <b>Monday–Friday, 9:00 AM – 4:30 PM</b> at 243 Charles St., 8th floor, Room 830.<br><br><b>Drop-off:</b> Room 822, 8th floor, Mass Eye and Ear (243 Charles St), or Room 364, 3rd floor, Schepens Eye Research Institute (20 Staniford St).<br><button class='chip' data-open-dates>Next drop-off dates</button><br><b>Whole blood (EDTA, purple top):</b> marked bin in the hallway refrigerator outside Room 830.",
    go: "processing", chips: ["Sanger cutoff time", "Where is the core?"] },
  { k: ["sanger", "cutoff", "deadline", "next day", "turnaround", "results", "how long", "4pm", "9am", "when"], q: "Sanger cutoff time",
    a: "<b>In by 9:00 AM</b>: results the <b>next business day</b>.<br><b>In by 4:00 PM</b>: results after <b>1 business day</b>.<br>Runs are Monday–Friday, excluding holidays. <button class='chip' data-open-dates>See next drop-off dates</button>", go: "sanger", chips: ["Sanger concentration", "How do I label Sanger tubes?"] },
  { k: ["sanger", "concentration", "how much", "ng", "template", "amount", "dna", "plasmid", "pcr product"], q: "Sanger concentration",
    a: "Generally 20–100 ng/µL. Each reaction is <b>20 µL total: 10 µL template + 10 µL primer at 3.2 pmol (2.5 µM)</b>. The template amount depends on the type. Use the <a href='#tools' data-go='tools'>Sanger template helper</a> or check the table on the Sanger page.", go: "sanger" },
  { k: ["primer", "primers", "design", "primer3"], q: "Primer guidance",
    a: "Use <b>one sequencing primer per reaction</b>, diluted to 3.2 pmol (2.5 µM), 10 µL per reaction. For design, try Primer3Plus or the UCSC primer design tool.", go: "sanger" },
  { k: ["te", "buffer", "edta", "dilute", "dilution", "water"], q: "Can I use TE buffer?",
    a: "<b>No.</b> EDTA can inhibit the sequencing reaction. Dilute in water or Tris buffer <i>without</i> EDTA. Always purify PCR products first to remove excess dNTPs.", go: "sanger" },
  { k: ["label", "labeling", "sample id", "name", "naming", "tube", "format", "id"], q: "How do I label Sanger tubes?",
    a: "Write the Sample ID on the <b>top of the tube</b>, using tubes with attached caps. Format: your ID + the tube label (or well coordinates) joined by underscores, with no spaces or special characters, e.g. <code>HS_M13_1F</code>. For NGS use <code>Initials_001</code>, e.g. <code>HS_001</code>. The <a href='#tools' data-go='tools'>Sample ID generator</a> can make these for you.", go: "tools" },
  { k: ["plate", "96", "well", "h12", "strip", "tubes", "48"], q: "Plates or strip tubes?",
    a: "Fewer than 48 samples: use <b>8-strip PCR tubes</b>. Larger orders: a <b>96-well PCR plate</b>. Leave <b>well H12 empty</b> for the internal control.", go: "sanger" },
  { k: ["fail", "failed", "troubleshoot", "bad", "noisy", "no signal", "problem"], q: "My Sanger reaction failed",
    a: "Common causes: wrong DNA quantification, contamination, poor primer design, or leftover PCR reagents. Check that your negative-control PCR is blank and your products are cleaned up. If you're still stuck, email <a href='mailto:ogicore@meei.harvard.edu'>ogicore@meei.harvard.edu</a> with your trace files.", go: "sanger" },
  { k: ["quality", "qv", "read length", "accuracy", "error"], q: "How good is the Sanger data?",
    a: "OGI mean quality is <b>QV 50.1</b>, about a 0.0010% probability of error. Typical plasmid read length is <b>&gt;1000 bp</b> with standard sequencing.", go: "sanger" },
  { k: ["price", "cost", "how much", "rate", "fee", "charge", "pricing", "$"], q: "How much does it cost?",
    a: "Prices come in three tiers: <b>MGB</b>, <b>External Academic</b> and <b>External Industry</b>. Ask about a specific service (e.g. <i>“price of Sanger”</i> or <i>“NovaSeq S4 cost”</i>), or use the <a href='#pricing' data-go='pricing'>cost estimator</a> to add up a project.", go: "pricing" },
  { k: ["bill", "billing", "fund", "fund number", "pay", "invoice", "order", "account", "ilab", "payment", "schedule", "booking", "book"], q: "How do I order and pay?",
    a: "Orders, instrument scheduling and billing go through the <b>MGB Research Core Facilities</b> system, where you enter your fund number. <a class='btn-inline' target='_blank' rel='noopener' href=" + window.SITE.orderUrl + "'>Order on the MGB core site ↗</a><br><small>All ordering happens there. This site only explains services and estimates costs.</small>" },
  { k: ["quote", "estimate", "custom", "consultation", "project"], q: "Request a quote",
    a: "Email <a href='mailto:ogicore@meei.harvard.edu'>ogicore@meei.harvard.edu</a> with the investigator name, phone, email and as much project detail as possible. The <a href='#pricing' data-go='pricing'>cost estimator</a> can draft that email for you. When you're ready to order, use the MGB core site.", go: "pricing" },
  { k: ["blood", "edta", "purple", "extraction", "extract", "dna extraction", "whole blood"], q: "DNA extraction from blood",
    a: "We extract DNA from fresh whole blood in <b>EDTA (purple-top) tubes</b>. Each sample is checked by fluorometry for at least <b>20 ng/µL or 2 µg per aliquot</b>. Drop them off in Room 822 (8th floor) and fill out the drop-off sheet.", go: "processing" },
  { k: ["rna", "paxgene", "pax", "batch", "48"], q: "RNA extraction from PAXgene",
    a: "RNA is extracted from PAXgene tubes (not provided) in <b>batches of 48</b>. Tubes are stored at −80 °C until processed.", go: "processing" },
  { k: ["plasma", "serum", "buffy", "coat", "hour"], q: "Plasma, serum and buffy coat",
    a: "These are processed <b>immediately on arrival</b>, ideally within one hour of the blood draw, and stored at −80 °C unless you request long-term storage. <b>Tell staff</b> when you drop off samples for plasma, serum or buffy coat.", go: "processing" },
  { k: ["storage", "store", "freezer", "biobank", "retrieve", "retrieval", "lims", "barcode"], q: "Sample storage and retrieval",
    a: "Every sample is accessioned into our <b>Progeny LIMS</b> and barcoded. Freezers are <b>monitored 24/7</b> with staff on call. Retrieval is billed per sample and needs authorization from the study investigator.", go: "processing" },
  { k: ["ngs", "library", "prep", "requirements", "input", "minimum", "volume", "how much", "amplicon", "wgs", "rna-seq", "gedi"], q: "NGS sample requirements",
    a: "We <b>won't accept samples under 10 µL</b>. Typical inputs: Amplicon 150 ng–1 µg (20 µL); Plasmid 100–500 ng (20 µL); RNA 850 ng (50 µL); WGS 2–4 µg (50–100 µL, 24-sample minimum); GEDi 5 µg (100 µL, 6-sample minimum). The full table is on the <a href='#libprep' data-go='libprep'>Library Prep page</a>.", go: "libprep" },
  { k: ["share", "sharing", "lane", "wait", "pool with", "multiplex", "per read"], q: "Can I share a flow cell?",
    a: "Yes. Illumina sequencing is sold <b>by flow cell</b>, not per read, but you can multiplex with other investigators. Samples are grouped by read length, index compatibility and coverage, so the wait is usually <b>within 2–3 weeks</b>.", go: "seqonly" },
  { k: ["flow cell", "flowcell", "which", "recommend", "miseq", "novaseq", "reads", "output", "sp", "s1", "s2", "s4"], q: "Which flow cell do I need?",
    a: "Enter your sample count, reads per sample and read length in the <a href='#tools' data-go='tools'>flow cell finder</a> and it will suggest the smallest flow cell that fits, with the price. Output ranges: MiSeq v3 44–50M paired-end reads; NovaSeq SP 1.3–1.6B, S4 16–20B.", go: "tools" },
  { k: ["loading", "concentration", "pm", "nm", "molarity", "pool"], q: "Loading concentrations",
    a: "<b>MiSeq:</b> v3: 6–20 pM final, 4 nM pool; v2: 6–10 pM final, 2–4 nM pool.<br><b>NovaSeq:</b> PCR-free DNA 175–350 pM (0.875–1.75 nM pool); PCR-amplified 300–600 pM (1.5–3.0 nM); single cell 250–500 pM (1.25–2.5 nM).<br>Libraries should be at least <b>2 nM</b>. The <a href='#tools' data-go='tools'>molarity converter</a> turns ng/µL into nM.", go: "seqonly" },
  { k: ["sequencing only", "my library", "prepared", "pooled", "own library", "includes"], q: "What does sequencing-only include?",
    a: "Quantification of your pooled library, denaturation, sequencing and data delivery. Library prep, normalization and pooling are <b>not included</b>, but we can do them for an extra charge.", go: "seqonly" },
  { k: ["data", "delivery", "dropbox", "download", "fastq", "receive", "cloud"], q: "How do I get my data?",
    a: "Data is delivered through a <b>secure cloud link or Dropbox</b>, depending on its size. DRAGEN v4 secondary analysis is available.", go: "seqonly" },
  { k: ["bioinformatics", "analysis", "mbc", "pipeline", "dragen", "custom analysis", "sudeep"], q: "Bioinformatics help",
    a: "Custom analysis is available through the <b>MEEI Bioinformatics Center (MBC)</b>. Contact Senior Bioinformaticist Sudeep Mehrotra at <a href='mailto:sudeep_mehrotra@meei.harvard.edu'>sudeep_mehrotra@meei.harvard.edu</a>.", go: "seqonly" },
  { k: ["re-prep", "reprep", "redo", "repeat", "free"], q: "Will you re-prep failed libraries?",
    a: "Failed samples are usually re-prepped <b>free of charge</b> if the submission guidelines were followed. This doesn't apply to low volume (≤10 µL) or low concentration (&lt;10 ng/µL) samples. Coordinate those submissions with staff first.", go: "libprep" },
  { k: ["training", "train", "self", "self-service", "use instrument", "instrument", "book", "reserve"], q: "Can I use the instruments myself?",
    a: "Yes, <b>after training</b>. Email the core for training times. Once trained, schedule time through the MGB core website. Our staff can also run any of these for you.", go: "instruments" },
  { k: ["covaris", "shear", "shearing", "fragment", "sonicate"], q: "Covaris shearing limits",
    a: "Nucleic acids only, <b>max 5 µg DNA</b>. 175 bp–1.5 kb: 5–50 µL in AFA-TUBE strips/plates · 150 bp–1.5 kb: 130 µL microTUBE-130 · 6–20 kb: 150 µL g-TUBE.", go: "instruments" },
  { k: ["tapestation", "screentape", "tape", "bioanalyzer", "din", "rin", "rqs", "integrity"], q: "Which ScreenTape should I use?",
    a: "Short libraries (35–1000 bp): <b>D1000</b>, or <b>HS D1000</b> if dilute. Up to 5 kb: <b>D5000 / HS D5000</b>. Genomic DNA: <b>Genomic DNA</b> tape. RNA: <b>RNA</b> or <b>HS RNA</b>. The <a href='#tools' data-go='tools'>ScreenTape picker</a> will choose for you.", go: "tools" },
  { k: ["contact", "email", "phone", "call", "who", "staff", "hilary", "janvi", "reach"], q: "Contact the core",
    a: "Email <a href='mailto:ogicore@meei.harvard.edu'>ogicore@meei.harvard.edu</a><br><b>Hilary Scott, PhD</b>, Core Director: x36441<br><b>Janvi Manish Shah</b>, Senior Research Technologist: <a href='mailto:jshah14@mgh.harvard.edu'>jshah14@mgh.harvard.edu</a><br>Main line +1 617-523-7900", go: "contact" },
  { k: ["where", "location", "address", "room", "find", "directions", "floor", "830"], q: "Where is the core?",
    a: "Mass Eye and Ear, <b>243 Charles Street, 8th floor, Room 830</b>, Boston, MA 02114. Enter through the <b>main entrance at 35 Fruit Street</b> (use that address in GPS). By T: <b>Red Line to Charles/MGH</b>, a 2-minute walk. Drop off samples in <b>Room 822</b> (8th floor), or at Schepens Eye Research Institute, Room 364, 3rd floor, 20 Staniford St. Elevators are at the back of Mass Eye and Ear.", go: "find", chips: ["Where do I park?"] },
  { k: ["park", "parking", "car", "drive", "driving", "garage", "valet", "validate", "validation"], q: "Where do I park?",
    a: "Use the <b>Mass Eye and Ear lots</b>. Mass Eye and Ear doesn't validate parking in MGH garages. Valet is available at the main entrance on Fruit Street on weekdays. For GPS, use <b>35 Fruit Street, Boston, MA 02114</b>. Taking the Red Line to Charles/MGH is usually easier.", go: "find" },
  { k: ["t", "mbta", "subway", "train", "red line", "transit", "station", "walk"], q: "How do I get there by T?",
    a: "Take the <b>Red Line to Charles/MGH</b>. Exit to the right, cross toward the Liberty Hotel, then follow the sidewalk to the left. Mass Eye and Ear is just past the hotel. Enter at the main entrance and take the elevator to the <b>8th floor, Room 830</b>.", go: "find" },
  { k: ["acknowledge", "acknowledgement", "cite", "citation", "publication", "paper", "grant", "p30"], q: "How do I acknowledge the core?",
    a: "Please include this in publications and presentations:<br><i>“Sequencing and analysis were provided by the Ocular Genomics Institute (OGI) Genomics Core and was funded by the NIH National Eye Institute Core Grant P30EY014104.”</i><br><button class='copy-ack chip'>Copy statement</button>", go: "home" },
  { k: ["clia", "clinical", "certified", "diagnostic", "quality"], q: "Is the lab CLIA-certified?",
    a: "Yes. We are a CLIA-certified laboratory that provides diagnostic testing to MEEI clinicians, and researchers get the same quality standards.", go: "home" },
  { k: ["gedi", "eye disease", "panel", "retinal", "glaucoma", "retnet", "optic"], q: "What is the GEDi panel?",
    a: "<b>GEDi (Genetic Eye Disease)</b> is our selective exon-capture panel for ocular disease genes: RetNeT, glaucoma, optic neuropathy and mitochondrial DNA. It uses Agilent SureSelect XT with a 6-sample minimum and needs 5 µg DNA in 100 µL.", go: "libprep" },
  { k: ["exome", "wes", "single cell", "single-cell", "scrna", "other services", "custom"], q: "Do you do exome or single-cell?",
    a: "Other library types, including exome capture, are available <b>on request after consultation</b>. Email <a href='mailto:ogicore@meei.harvard.edu'>ogicore@meei.harvard.edu</a> and tell us about the project. Early planning helps.", go: "contact" },
  { k: ["history", "established", "about", "founded", "mission"], q: "About the core",
    a: "The OGI Genomics Core was established in <b>April 2013</b> by the Mass Eye and Ear Department of Ophthalmology with support from NEI P30 grant EY014104. We handle projects from sample prep through sequencing and analysis in a CLIA-certified environment, with a single point of contact throughout.", go: "home" }
];

window.GLOSSARY = [];

window.KB.push(
  { k: ["deadline", "deadlines", "next", "dates", "when", "amplicon", "wgs", "rna-seq", "rnaseq", "tuesday", "monday", "schedule", "submission"], q: "When are the drop-off deadlines?",
    a: "<b>Sanger:</b> by 9 AM (next business day) or 4 PM (after 1 business day)<br><b>Amplicon:</b> every Tuesday by 11 AM<br><b>WGS:</b> 1st &amp; 3rd Monday by 11 AM<br><b>RNA-seq:</b> 2nd &amp; 4th Monday by 11 AM<br><b>Sequencing only:</b> anytime<br><button class='chip' data-open-dates>See the next dates</button>" },
  { k: ["fund", "fund number", "account", "grant", "charge"], q: "Where do I enter my fund number?",
    a: "Fund numbers are entered on the <b>MGB core site</b> when you place your order. <a class='btn-inline' target='_blank' rel='noopener' href='" + window.SITE.orderUrl + "'>Order on MGB ↗</a>" }
);
