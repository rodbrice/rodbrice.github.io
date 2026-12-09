import type { Locale } from "./locales.ts";

const en = {
  "nav.sections": "On this page",
  "a11y.skipLink": "Skip to content",
  "meta.imageAlt": "Roduit Brice, full stack developer",
  "language.label": "Language",
  "theme.dark": "Dark theme",
  "meta.jobTitle": "Full Stack Developer",
  "home.title": "Roduit Brice · Full Stack Developer",
  "home.description":
    "Roduit Brice, full stack developer in Switzerland. I build practical software around real workflows with C#/.NET, React and TypeScript.",
  "home.role": "Full Stack Developer | C#/.NET · React · TypeScript",
  "home.lead":
    "I build practical software around real workflows, from understanding user needs to full-stack implementation, automated testing and client validation.",
  "home.pitch":
    "I build business web apps: offline tablet workflows, APIs and PostgreSQL data, and the PDF and Excel documents that come out of them.",
  "scene.title": "Field operations app",
  "scene.caption":
    "A report captured offline on a tablet syncs to the API, waits in the office review queue, is validated, and becomes PDF and Excel documents. Generic shapes, not the real screens.",
  "scene.tablet": "Tablet · offline",
  "scene.sync": "Sync",
  "scene.review": "Office review",
  "scene.validation": "validation",
  "scene.pause": "Pause animation",
  "card.flow": "Flow:",
  "card.then": "then",
  "home.linkedinLink": "LinkedIn profile",
  "home.githubLink": "Code on GitHub",
  "home.projectsLink": "View projects",
  "home.contactLink": "Contact",
  "projects.title": "Selected projects",
  "projects.featured": "Featured work",
  "projects.other": "Other engineering projects",
  "project.back": "All projects",
  "project.stack": "Technologies",
  "project.confidential":
    "Client project: names, screens and code are confidential. This page shares only non-confidential project information.",
  "project.facts": "Facts",
  "project.type": "Type",
  "project.context": "Context",
  "project.clientWork": "Client work, confidential",
  "project.private":
    "Private project: code and screens are not public. This page shares only general information about the project.",
  "project.privateWork": "Private project, code not public",
  "project.next": "Next project",
  "project.architecture": "Architecture",
  "project.figure": "Figure",
  "project.illustration":
    "An illustration for this site, not the project code.",
  "project.media": "Screenshots",
  "project.problem": "Problem",
  "project.contribution": "My contribution",
  "project.result": "Result",
  "project.status": "Current status",
  "project.readCase": "Read case study",
  "project.viewSource": "View source",
  "project.visitSite": "Visit the site",
  "project.website": "Website",
  "project.clientProject": "Private client project",
  "project.privateProject": "Private project",
  "project.publicRepository": "Public repository",
  "project.evidence": "Evidence",
  "project.walkthrough": "Architecture walkthrough available on request",
  "project.flow": "Field-to-office flow",
  "project.synthetic": "Illustrative — synthetic data.",
  "status.clientValidation": "Final client validation",
  "status.firstRelease": "v0.1.0 released",
  "status.inDevelopment": "In development",
  "status.mvpInDevelopment": "MVP in development",
  "status.earlyDevelopment": "Early development",
  "status.personal": "Personal project",
  "status.academic": "Academic project",
  "status.experiment": "Experiment",
  "about.title": "About",
  "about.body":
    "Software developer based in Switzerland, working professionally as a freelancer since 2023. I build backend and full-stack applications in C#/.NET, React and TypeScript, with a particular interest in software architecture, automation, testing and business software. I use AI tools to move faster without giving up control: I design the architecture, review every change and only ship what is tested.",
  "about.clients":
    "I work directly with the people who will use the software: I clarify their rules through questions and written answers, record each decision, have prototypes validated before building, and turn each change request into a plan of small, tested deliveries. As a freelancer since 2023, I work autonomously, from the first questions to delivery.",
  "about.automation":
    "I automate what is repetitive or easy to get wrong: PDF and Excel documents generated from validated reports, continuous integration that stops a change when a test fails, and plan-review, a tool that flags risky infrastructure changes before they are applied.",
  "about.site":
    "This site shows how I build for the modern web: Astro and TypeScript, scroll-driven CSS animations without a client-side framework, accessibility tests in both themes and a performance budget checked on every change.",
  "about.siteLink": "Source code of this site",
  "about.availability":
    "I am open to software developer positions in Switzerland and to freelance projects.",
  "approach.title": "How I work",
  "approach.stage": "stage",
  "approach.understand.title": "Understand the workflow",
  "approach.understand.body":
    "I start from how the work is done today, working directly with the people who do it to clarify their rules.",
  "approach.prototype.title": "Prototype and validate",
  "approach.prototype.body":
    "Before implementation, I check the rules and interactive prototypes with the people who will use the software.",
  "approach.build.title": "Build and test",
  "approach.build.body":
    "I build in small steps with supervised coding agents, review every change and check it with automated tests and continuous integration.",
  "approach.review.title": "Review with users",
  "approach.review.body":
    "I review the result with the people who use it; the field operations system is now in final validation with the client.",
  "experience.title": "Experience and education",
  "skills.title": "Technologies",
  "skills.usedIn": "Used in",
  "contact.title": "Contact",
  "contact.body": "You can reach me on LinkedIn or find my code on GitHub.",
  "notFound.pageTitle": "Page not found",
  "notFound.description": "This page does not exist.",
  "notFound.title": "Page not found",
  "notFound.body": "The page you are looking for does not exist or has moved.",
  "notFound.back": "Back to the home page",
} as const;

export type UiKey = keyof typeof en;

/** Every locale must define exactly the English keys; TypeScript rejects missing or extra ones. */
type Dictionary = Record<UiKey, string>;

const pt: Dictionary = {
  "nav.sections": "Nesta página",
  "a11y.skipLink": "Pular para o conteúdo",
  "meta.imageAlt": "Roduit Brice, desenvolvedor full stack",
  "language.label": "Idioma",
  "theme.dark": "Tema escuro",
  "meta.jobTitle": "Desenvolvedor full stack",
  "home.title": "Roduit Brice · Desenvolvedor full stack",
  "home.description":
    "Roduit Brice, desenvolvedor full stack na Suíça. Desenvolvo software para fluxos de trabalho reais com C#/.NET, React e TypeScript.",
  "home.role": "Desenvolvedor full stack | C#/.NET · React · TypeScript",
  "home.lead":
    "Desenvolvo software para fluxos de trabalho reais: entendo as necessidades, implemento a solução full stack, testo e valido com quem a usa.",
  "home.pitch":
    "Desenvolvo aplicações web de negócio: fluxos offline no tablet, APIs e dados em PostgreSQL, e os documentos PDF e Excel que saem deles.",
  "scene.title": "Aplicação de operações em campo",
  "scene.caption":
    "Um relatório registrado offline no tablet é sincronizado com a API, aguarda na fila de revisão do escritório, é validado e vira documentos PDF e Excel. Formas genéricas, não as telas reais.",
  "scene.tablet": "Tablet · offline",
  "scene.sync": "Sincronização",
  "scene.review": "Revisão no escritório",
  "scene.validation": "validação",
  "scene.pause": "Pausar animação",
  "card.flow": "Fluxo:",
  "card.then": "depois",
  "home.linkedinLink": "Perfil no LinkedIn",
  "home.githubLink": "Código no GitHub",
  "home.projectsLink": "Ver projetos",
  "home.contactLink": "Contato",
  "projects.title": "Projetos selecionados",
  "projects.featured": "Trabalhos em destaque",
  "projects.other": "Outros projetos de engenharia",
  "project.back": "Todos os projetos",
  "project.stack": "Tecnologias",
  "project.confidential":
    "Projeto de cliente: nomes, telas e código são confidenciais. Esta página apresenta apenas informações não confidenciais.",
  "project.facts": "Ficha de fatos",
  "project.type": "Tipo",
  "project.context": "Contexto",
  "project.clientWork": "Projeto de cliente, confidencial",
  "project.private":
    "Projeto privado: o código e as telas não são públicos. Esta página apresenta apenas informações gerais sobre o projeto.",
  "project.privateWork": "Projeto privado, código não público",
  "project.next": "Próximo projeto",
  "project.architecture": "Arquitetura",
  "project.figure": "Figura",
  "project.illustration":
    "Uma ilustração para este site, não o código do projeto.",
  "project.media": "Capturas de tela",
  "project.problem": "Problema",
  "project.contribution": "Minha contribuição",
  "project.result": "Resultado",
  "project.status": "Estado atual",
  "project.readCase": "Ler o estudo de caso",
  "project.viewSource": "Ver o código-fonte",
  "project.visitSite": "Acessar o site",
  "project.website": "Site",
  "project.clientProject": "Projeto privado para cliente",
  "project.privateProject": "Projeto privado",
  "project.publicRepository": "Repositório público",
  "project.evidence": "Evidências",
  "project.walkthrough": "Apresentação da arquitetura disponível sob pedido",
  "project.flow": "Fluxo do campo ao escritório",
  "project.synthetic": "Ilustrativo — dados sintéticos.",
  "status.clientValidation": "Validação final com o cliente",
  "status.firstRelease": "v0.1.0 publicada",
  "status.inDevelopment": "Em desenvolvimento",
  "status.mvpInDevelopment": "MVP em desenvolvimento",
  "status.earlyDevelopment": "Desenvolvimento inicial",
  "status.personal": "Projeto pessoal",
  "status.academic": "Projeto acadêmico",
  "status.experiment": "Experimento",
  "about.title": "Sobre",
  "about.body":
    "Desenvolvedor de software baseado na Suíça, com experiência profissional como freelancer desde 2023. Desenvolvo aplicações backend e full stack em C#/.NET, React e TypeScript, com interesse particular em arquitetura de software, automação, testes e sistemas de negócio. Uso ferramentas de IA para ganhar velocidade, sem abrir mão do controle: eu defino a arquitetura, reviso cada mudança e só entrego o que está testado.",
  "about.clients":
    "Trabalho diretamente com quem vai usar o software: esclareço as regras com perguntas e respostas por escrito, registro cada decisão, valido protótipos antes de desenvolver e transformo cada pedido de mudança num plano de entregas pequenas e testadas. Como freelancer desde 2023, trabalho de forma autônoma, das primeiras perguntas à entrega.",
  "about.automation":
    "Automatizo o que é repetitivo ou fácil de errar: documentos PDF e Excel gerados a partir de relatórios validados, integração contínua que barra uma mudança quando um teste falha, e o plan-review, uma ferramenta que aponta mudanças de infraestrutura arriscadas antes de serem aplicadas.",
  "about.site":
    "Este site mostra como desenvolvo para a web moderna: Astro e TypeScript, animações em CSS guiadas pela rolagem, sem framework no navegador, testes de acessibilidade nos dois temas e um orçamento de desempenho verificado a cada mudança.",
  "about.siteLink": "Código-fonte deste site",
  "about.availability":
    "Estou aberto a vagas de desenvolvedor de software na Suíça e a projetos freelance.",
  "approach.title": "Como eu trabalho",
  "approach.stage": "etapa",
  "approach.understand.title": "Entender o fluxo de trabalho",
  "approach.understand.body":
    "Parto de como o trabalho é feito hoje, diretamente com quem o faz, para esclarecer as regras.",
  "approach.prototype.title": "Prototipar e validar",
  "approach.prototype.body":
    "Antes de implementar, confiro as regras e protótipos interativos com quem vai usar o software.",
  "approach.build.title": "Desenvolver e testar",
  "approach.build.body":
    "Desenvolvo em pequenas etapas com agentes de programação sob minha supervisão, reviso cada mudança e a verifico com testes automatizados e integração contínua.",
  "approach.review.title": "Revisar com os usuários",
  "approach.review.body":
    "Reviso o resultado com quem o usa; o sistema de gestão de operações em campo está agora em validação final com o cliente.",
  "experience.title": "Trajetória",
  "skills.title": "Tecnologias",
  "skills.usedIn": "Usado em",
  "contact.title": "Contato",
  "contact.body":
    "Você pode falar comigo pelo LinkedIn ou ver meu código no GitHub.",
  "notFound.pageTitle": "Página não encontrada",
  "notFound.description": "Esta página não existe.",
  "notFound.title": "Página não encontrada",
  "notFound.body": "A página que você procura não existe ou mudou de endereço.",
  "notFound.back": "Voltar para a página inicial",
};

const fr: Dictionary = {
  "nav.sections": "Sur cette page",
  "a11y.skipLink": "Aller au contenu",
  "meta.imageAlt": "Roduit Brice, développeur full stack",
  "language.label": "Langue",
  "theme.dark": "Thème sombre",
  "meta.jobTitle": "Développeur full stack",
  "home.title": "Roduit Brice · Développeur full stack",
  "home.description":
    "Roduit Brice, développeur full stack en Suisse. Je conçois des logiciels adaptés à des processus de travail réels avec C#/.NET, React et TypeScript.",
  "home.role": "Développeur full stack | C#/.NET · React · TypeScript",
  "home.lead":
    "Je construis des logiciels adaptés à des processus de travail réels\u00a0: comprendre les besoins, concevoir et développer la solution, la tester, puis la valider avec les utilisateurs.",
  "home.pitch":
    "Je développe des applications web métier\u00a0: processus hors ligne sur tablette, API et données PostgreSQL, et les documents PDF et Excel qui en sortent.",
  "scene.title": "Application des opérations de chantier",
  "scene.caption":
    "Un rapport saisi hors ligne sur la tablette se synchronise avec l’API, attend dans la file de contrôle au bureau, est validé, puis devient des documents PDF et Excel. Formes génériques, pas les vrais écrans.",
  "scene.tablet": "Tablette · hors ligne",
  "scene.sync": "Synchronisation",
  "scene.review": "Contrôle au bureau",
  "scene.validation": "validation",
  "scene.pause": "Mettre l’animation en pause",
  "card.flow": "Flux\u00a0:",
  "card.then": "puis",
  "home.linkedinLink": "Profil LinkedIn",
  "home.githubLink": "Code sur GitHub",
  "home.projectsLink": "Voir les projets",
  "home.contactLink": "Contact",
  "projects.title": "Projets choisis",
  "projects.featured": "Projets phares",
  "projects.other": "Autres projets d’ingénierie",
  "project.back": "Tous les projets",
  "project.stack": "Technologies",
  "project.confidential":
    "Projet client\u00a0: les noms, les écrans et le code sont confidentiels. Cette page présente uniquement des informations non confidentielles.",
  "project.facts": "Fiche technique",
  "project.type": "Type",
  "project.context": "Contexte",
  "project.clientWork": "Projet client, confidentiel",
  "project.private":
    "Projet privé\u00a0: le code et les écrans ne sont pas publics. Cette page ne présente que des informations générales sur le projet.",
  "project.privateWork": "Projet privé, code non public",
  "project.next": "Projet suivant",
  "project.architecture": "Architecture",
  "project.figure": "Figure",
  "project.illustration":
    "Une illustration pour ce site, pas le code du projet.",
  "project.media": "Captures d’écran",
  "project.problem": "Problème",
  "project.contribution": "Ma contribution",
  "project.result": "Résultat",
  "project.status": "État actuel",
  "project.readCase": "Lire l’étude de cas",
  "project.viewSource": "Voir le code source",
  "project.visitSite": "Visiter le site",
  "project.website": "Site web",
  "project.clientProject": "Projet client privé",
  "project.privateProject": "Projet privé",
  "project.publicRepository": "Dépôt public",
  "project.evidence": "Éléments vérifiables",
  "project.walkthrough": "Présentation de l’architecture possible sur demande",
  "project.flow": "Flux du terrain au bureau",
  "project.synthetic": "Illustration — données synthétiques.",
  "status.clientValidation": "Validation finale par le client",
  "status.firstRelease": "v0.1.0 publiée",
  "status.inDevelopment": "En développement",
  "status.mvpInDevelopment": "MVP en développement",
  "status.earlyDevelopment": "Développement initial",
  "status.personal": "Projet personnel",
  "status.academic": "Projet académique",
  "status.experiment": "Expérimentation",
  "about.title": "À propos",
  "about.body":
    "Développeur logiciel basé en Suisse, avec une expérience professionnelle freelance depuis 2023. Je conçois des applications backend et full stack en C#/.NET, React et TypeScript, avec un intérêt particulier pour l’architecture logicielle, l’automatisation, les tests et les systèmes métier. J’utilise des outils d’IA pour aller plus vite, sans perdre le contrôle\u00a0: je conçois l’architecture, je relis chaque changement et je ne livre que ce qui est testé.",
  "about.clients":
    "Je travaille directement avec les personnes qui utiliseront le logiciel\u00a0: je clarifie leurs règles par des questions et des réponses écrites, je consigne chaque décision, je fais valider des prototypes avant de développer et je transforme chaque demande de modification en un plan de petites livraisons testées. Freelance depuis 2023, je travaille de façon autonome, des premières questions à la livraison.",
  "about.automation":
    "J’automatise ce qui est répétitif ou source d’erreurs\u00a0: des documents PDF et Excel générés à partir des rapports validés, une intégration continue qui bloque un changement dès qu’un test échoue, et plan-review, un outil qui signale les changements d’infrastructure risqués avant leur application.",
  "about.site":
    "Ce site montre ma façon de développer pour le web moderne\u00a0: Astro et TypeScript, des animations CSS pilotées par le défilement sans framework côté client, des tests d’accessibilité dans les deux thèmes et un budget de performance vérifié à chaque changement.",
  "about.siteLink": "Code source de ce site",
  "about.availability":
    "Je suis ouvert à un poste de développeur logiciel en Suisse ainsi qu’à des missions freelance.",
  "approach.title": "Ma façon de travailler",
  "approach.stage": "étape",
  "approach.understand.title": "Comprendre le processus",
  "approach.understand.body":
    "Je pars de la façon dont le travail se fait aujourd’hui, directement avec les personnes concernées, pour clarifier leurs règles.",
  "approach.prototype.title": "Prototyper et valider",
  "approach.prototype.body":
    "Avant l’implémentation, je vérifie les règles et des prototypes interactifs avec les personnes qui utiliseront le logiciel.",
  "approach.build.title": "Développer et tester",
  "approach.build.body":
    "Je développe par petites étapes avec des agents de programmation sous ma supervision, je relis chaque changement et je le vérifie par des tests automatisés et l’intégration continue.",
  "approach.review.title": "Vérifier avec les utilisateurs",
  "approach.review.body":
    "Je valide le résultat avec les personnes qui l’utilisent\u00a0; le système de gestion des opérations de chantier est actuellement en validation finale par le client.",
  "experience.title": "Parcours",
  "skills.title": "Technologies",
  "skills.usedIn": "Utilisé dans",
  "contact.title": "Contact",
  "contact.body":
    "Vous pouvez me contacter sur LinkedIn ou voir mon code sur GitHub.",
  "notFound.pageTitle": "Page introuvable",
  "notFound.description": "Cette page n’existe pas.",
  "notFound.title": "Page introuvable",
  "notFound.body": "La page que vous cherchez n’existe pas ou a été déplacée.",
  "notFound.back": "Retour à l’accueil",
};

export const ui: Record<Locale, Dictionary> = { en, pt, fr };

export function useTranslations(locale: Locale): (key: UiKey) => string {
  return (key) => ui[locale][key];
}
