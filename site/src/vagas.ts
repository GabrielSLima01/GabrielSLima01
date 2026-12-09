/**
 * Conteúdo do site para cada tipo de vaga, baseado nos currículos.
 * Cada vaga tem sua branch (campo `branch`). O painel /admin13020508 escolhe
 * qual branch fica em produção na Vercel.
 * Se mudar a lista de vagas, atualize também api/_lib/config.js.
 */

export type Card = {
  tag: string;
  titulo: string;
  texto: string;
  stack: string[];
  link?: { texto: string; url: string };
};

export type Vaga = {
  id: VagaId;
  label: string; // nome curto mostrado no painel
  branch: string;
  tituloPagina: string;
  descricao: string;
  cargo: string; // HTML curto, com <strong> no destaque
  resumo: string; // HTML curto
  tituloProjetos: string;
  cards: Card[];
  tituloStack: string;
  stack: string[];
  contato: string;
  cores: [string, string]; // destaque da interface e das luzes da cena 3D
};

export type VagaId = "frontend" | "backend" | "fullstack" | "devops" | "suporte" | "scrum" | "geral";

// ---------- Cards reutilizáveis (somente fatos dos currículos) ----------
const C = {
  feneFront: {
    tag: "Produção · 2025–2026",
    titulo: "Plataforma de visitantes da FENEARTE",
    texto: "Fui o principal autor do front-end (~90 commits). Mapa interativo com Leaflet sobre a planta da feira, ~500 estandes, pins por categoria, trilhas de visitação, check-in por QR Code, login SSO e troca de idioma.",
    stack: ["React", "TypeScript", "Leaflet", "i18n"],
  },
  feneBack: {
    tag: "Produção · 2025–2026",
    titulo: "API da plataforma FENEARTE",
    texto: "API REST em Node.js/Express com Prisma e PostgreSQL. Troquei o login por OTP via telefone por SSO (Google, Microsoft e Facebook) e criei o painel administrativo com backup do banco.",
    stack: ["Node.js", "Express", "Prisma", "PostgreSQL", "Redis"],
  },
  feneFull: {
    tag: "Produção · 2025–2026",
    titulo: "Plataforma de visitantes da FENEARTE",
    texto: "Do front-end em React/TypeScript (mapa com ~500 estandes, SSO, painel admin) à API em Node.js com Prisma e PostgreSQL, com deploy automatizado via GitHub Actions, Docker e Nginx.",
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker"],
  },
  feneDevops: {
    tag: "Produção · 2025–2026",
    titulo: "Deploy da plataforma FENEARTE",
    texto: "Deploy automatizado em VPS com GitHub Actions via SSH e retentativas, containers Docker, Nginx como proxy reverso e Redis para cache. Migrei serviços da AWS para o Supabase.",
    stack: ["GitHub Actions", "Docker", "Nginx", "Redis", "VPS"],
  },
  portfolio3d: {
    tag: "Este site",
    titulo: "Portfólio 3D",
    texto: "Cena em Three.js com entrada encenada, molas físicas no movimento, squash & stretch no clique e pausa automática fora da tela. Respeita prefers-reduced-motion.",
    stack: ["Three.js", "TypeScript", "Vite", "WebGL"],
  },
  iaFront: {
    tag: "IA · 2026",
    titulo: "Transformação de imagens com IA",
    texto: "Interface de upload em React conectada a uma API FastAPI que roda um modelo LoRA treinado por mim sobre o InstructPix2Pix.",
    stack: ["React", "FastAPI", "PyTorch"],
  },
  iaBack: {
    tag: "IA · 2026",
    titulo: "API de transformação de imagens",
    texto: "API em FastAPI para inferência local de um adaptador LoRA que treinei sobre o InstructPix2Pix, com testes automatizados.",
    stack: ["FastAPI", "PyTorch", "CUDA", "pytest"],
  },
  certificados: {
    tag: "Em produção · 2026",
    titulo: "Envio de certificados",
    texto: "Valida e envia lotes de certificados por e-mail. Roda no meu servidor Ubuntu com systemd e Cloudflare Tunnel.",
    stack: ["Python", "Flask", "Linux"],
  },
  servidor: {
    tag: "Em produção · 2026",
    titulo: "Servidor próprio",
    texto: "Servidor Ubuntu com systemd e Cloudflare Tunnel, onde mantenho dois sistemas em produção: o envio de certificados (Flask) e o AutoData (Node.js).",
    stack: ["Ubuntu", "systemd", "Cloudflare Tunnel"],
  },
  autodata: {
    tag: "IA · 2026",
    titulo: "AutoData Fix 4.0",
    texto: "Confere requisitos legais em planilhas com IA e fontes oficiais. Implementei o fluxo de revisão e a exportação em XLSX.",
    stack: ["Node.js", "OpenAI API", "ExcelJS", "Playwright"],
  },
  onenuvem: {
    tag: "Equipe · 2025–2026",
    titulo: "OneNuvem",
    texto: "Armazenamento distribuído estilo Drive, com replicação entre nós via TCP, feito em equipe com sprints Scrum.",
    stack: ["Java", "TCP", "Sistemas distribuídos"],
    link: { texto: "Ver repositório →", url: "https://github.com/GabrielSLima01/OneNuvem" },
  },
  neoFront: {
    tag: "Equipe · Scrum Master",
    titulo: "NeoClinic",
    texto: "Sistema de gestão clínica com painéis por perfil e calendário de consultas. Revisei e integrei os pull requests de front-end e back-end do time.",
    stack: ["React", "Vite", "Node.js"],
    link: { texto: "Ver repositório →", url: "https://github.com/NeoClinic-UPE-TAES1/NeoClynic" },
  },
  neoScrum: {
    tag: "Scrum Master · 2025",
    titulo: "NeoClinic",
    texto: "Scrum Master do time que construiu uma plataforma de gestão clínica: backlog de 35 issues, 25 pull requests, 7 revisões formais e aprovação final das entregas para produção.",
    stack: ["Scrum", "GitHub Issues", "Code Review", "CI"],
    link: {
      texto: "Ver minhas revisões →",
      url: "https://github.com/NeoClinic-UPE-TAES1/NeoClynic/pulls?q=is%3Apr+reviewed-by%3AGabrielSLima01",
    },
  },
  upeInfra: {
    tag: "Estágio · 2025–2026",
    titulo: "NTI da UPE Caruaru",
    texto: "VMs Ubuntu no Proxmox, rede do campus (switches, DHCP e Wi-Fi), usuários com Active Directory e GPO, suporte a computadores e padronização de máquinas com Clonezilla.",
    stack: ["Proxmox", "Ubuntu", "Active Directory", "GPO"],
  },
  upeTime: {
    tag: "Estágio · 2025–2026",
    titulo: "UPEPlay",
    texto: "Aplicação interna da UPE feita por uma equipe de estagiários, com branches separadas, pull requests e code review entre os colegas.",
    stack: ["Java", "Chakra UI", "PostgreSQL", "Git"],
  },
  monitoria: {
    tag: "Facilitação · 2025",
    titulo: "Monitoria de Cálculo",
    texto: "Monitor voluntário de Introdução ao Cálculo e Cálculo Diferencial e Integral, apoiando a aprendizagem de outros estudantes.",
    stack: ["Didática", "Comunicação"],
  },
} satisfies Record<string, Card>;

const STACK_FRONT = ["React", "TypeScript", "JavaScript", "Three.js", "Vite", "Tailwind CSS", "shadcn/ui", "Chakra UI", "Leaflet", "HTML", "CSS", "Figma", "Playwright", "Node.js", "Git", "GitHub Actions"];
const contato = (area: string) => `Procuro minha primeira vaga júnior em ${area}, em Recife, Caruaru ou remoto.`;

export const VAGAS: Record<VagaId, Vaga> = {
  frontend: {
    id: "frontend", label: "Front-end", branch: "frontend",
    tituloPagina: "Gabriel Lima — Desenvolvedor Front-end",
    descricao: "Portfólio de Gabriel Lima, desenvolvedor front-end júnior: React, TypeScript, Three.js e interfaces interativas.",
    cargo: "Desenvolvedor <strong>Front-end</strong> Júnior",
    resumo: "Crio interfaces em <strong>React</strong> e <strong>TypeScript</strong>, de mapas interativos a cenas 3D com <strong>Three.js</strong>, e coloco tudo em produção.",
    tituloProjetos: "Projetos de front-end",
    cards: [C.feneFront, C.portfolio3d, C.iaFront, C.neoFront],
    tituloStack: "Stack", stack: STACK_FRONT,
    contato: contato("front-end"),
    cores: ["#7c9cff", "#b47cff"],
  },
  backend: {
    id: "backend", label: "Back-end", branch: "backend",
    tituloPagina: "Gabriel Lima — Desenvolvedor Back-end",
    descricao: "Portfólio de Gabriel Lima, desenvolvedor back-end júnior: Node.js, Python, APIs REST, PostgreSQL e Docker.",
    cargo: "Desenvolvedor <strong>Back-end</strong> Júnior",
    resumo: "Construo APIs REST em <strong>Node.js</strong> e <strong>Python</strong>, com <strong>PostgreSQL</strong> e Redis, e coloco tudo em produção com Docker e CI/CD.",
    tituloProjetos: "Projetos de back-end",
    cards: [C.feneBack, C.iaBack, C.certificados, C.onenuvem],
    tituloStack: "Stack",
    stack: ["Node.js", "Express", "Python", "FastAPI", "Flask", "Java", "APIs REST", "PostgreSQL", "Prisma", "Redis", "Supabase", "Docker", "GitHub Actions", "Nginx", "Linux", "pytest"],
    contato: contato("back-end"),
    cores: ["#4fd1a5", "#3bb4f2"],
  },
  fullstack: {
    id: "fullstack", label: "Full Stack", branch: "fullstack",
    tituloPagina: "Gabriel Lima — Desenvolvedor Full Stack",
    descricao: "Portfólio de Gabriel Lima, desenvolvedor full stack júnior: React, TypeScript, Node.js, PostgreSQL e Docker.",
    cargo: "Desenvolvedor <strong>Full Stack</strong> Júnior",
    resumo: "Levo uma aplicação da interface em <strong>React</strong> à API em <strong>Node.js</strong> e ao deploy com <strong>Docker</strong> e GitHub Actions.",
    tituloProjetos: "Projetos",
    cards: [C.feneFull, C.iaFront, C.autodata, C.neoFront],
    tituloStack: "Stack",
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Three.js", "Node.js", "Express", "Python", "FastAPI", "PostgreSQL", "Prisma", "Redis", "Docker", "GitHub Actions", "Nginx", "Playwright"],
    contato: contato("desenvolvimento full stack"),
    cores: ["#7c9cff", "#4fd1a5"],
  },
  devops: {
    id: "devops", label: "DevOps", branch: "devops",
    tituloPagina: "Gabriel Lima — DevOps / Infraestrutura",
    descricao: "Portfólio de Gabriel Lima, DevOps júnior: Linux, Docker, CI/CD com GitHub Actions e Nginx.",
    cargo: "<strong>DevOps</strong> / Infraestrutura Júnior",
    resumo: "Automatizo deploys com <strong>GitHub Actions</strong> e <strong>Docker</strong>, cuido de servidores <strong>Linux</strong> e mantenho aplicações no ar.",
    tituloProjetos: "Infraestrutura e deploy",
    cards: [C.feneDevops, C.servidor, C.upeInfra, C.onenuvem],
    tituloStack: "Stack",
    stack: ["Linux (Ubuntu)", "Docker", "GitHub Actions", "CI/CD", "Nginx", "systemd", "Proxmox", "Cloudflare Tunnel", "Redis", "PostgreSQL", "Supabase", "VPS", "Node.js", "Python", "Git"],
    contato: contato("DevOps ou infraestrutura"),
    cores: ["#ff9f5a", "#ffd166"],
  },
  suporte: {
    id: "suporte", label: "Suporte / Infra", branch: "suporte",
    tituloPagina: "Gabriel Lima — Suporte e Infraestrutura de TI",
    descricao: "Portfólio de Gabriel Lima, suporte e infraestrutura de TI: redes, Active Directory, GPO, Linux e virtualização.",
    cargo: "Suporte e <strong>Infraestrutura de TI</strong>",
    resumo: "Administro redes, usuários com <strong>Active Directory</strong> e GPO, máquinas virtuais no <strong>Proxmox</strong> e dou suporte a quem usa.",
    tituloProjetos: "Experiência em infraestrutura",
    cards: [C.upeInfra, C.servidor, C.feneDevops, C.onenuvem],
    tituloStack: "Ferramentas",
    stack: ["Active Directory", "GPO", "Redes", "DHCP", "Wi-Fi", "Switches", "Windows", "Linux (Ubuntu)", "Proxmox", "Clonezilla", "Docker", "Nginx", "Python", "Git"],
    contato: contato("suporte ou infraestrutura de TI"),
    cores: ["#38d9e8", "#4fd1a5"],
  },
  scrum: {
    id: "scrum", label: "Scrum Master", branch: "scrum",
    tituloPagina: "Gabriel Lima — Scrum Master",
    descricao: "Portfólio de Gabriel Lima, Scrum Master júnior com base técnica: Scrum, Kanban, Jira e code review.",
    cargo: "<strong>Scrum Master</strong> Júnior",
    resumo: "Organizo o trabalho do time com <strong>Scrum</strong> e <strong>Kanban</strong> e entendo o código: no NeoClinic revisei e aprovei as entregas até a produção.",
    tituloProjetos: "Times e entregas",
    cards: [C.neoScrum, C.upeTime, C.feneFull, C.monitoria],
    tituloStack: "Ferramentas e práticas",
    stack: ["Scrum", "Kanban", "Jira", "Trello", "ClickUp", "Miro", "Figma", "GitHub Issues", "Pull Requests", "Code Review", "GitHub Actions", "SonarCloud", "Docker"],
    contato: contato("Scrum Master ou agilidade"),
    cores: ["#ff7ab6", "#ffb86b"],
  },
  geral: {
    id: "geral", label: "Dev (geral)", branch: "geral",
    tituloPagina: "Gabriel Lima — Desenvolvedor de Software",
    descricao: "Portfólio de Gabriel Lima, desenvolvedor de software júnior: JavaScript/TypeScript, Python, Java, SQL e Docker.",
    cargo: "Desenvolvedor de <strong>Software</strong> Júnior",
    resumo: "Desenvolvo em <strong>TypeScript</strong>, <strong>Python</strong> e <strong>Java</strong>, do front-end ao deploy, com uma aplicação em produção na FENEARTE.",
    tituloProjetos: "Projetos",
    cards: [C.feneFull, C.iaFront, C.autodata, C.onenuvem],
    tituloStack: "Stack",
    stack: ["JavaScript", "TypeScript", "Python", "Java", "SQL", "React", "Node.js", "FastAPI", "Flask", "PostgreSQL", "Docker", "GitHub Actions", "Git", "Scrum"],
    contato: contato("desenvolvimento"),
    cores: ["#7c9cff", "#b47cff"],
  },
};
