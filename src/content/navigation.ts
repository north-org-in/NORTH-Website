export type DesktopMenuKey = 'about' | 'research' | 'programmes';
export type SubNavigationItem = {label: string; href: string; description: string};
export type NavigationItem = {label: string; href: string; menu?: DesktopMenuKey; items?: SubNavigationItem[]};

export const navigation: NavigationItem[] = [
  {label:'Home',href:'/'},
  {label:'About',href:'/about',menu:'about',items:[
    {label:'This is NORTH',href:'/about',description:'Learn about our founding purpose and proposed institutional direction.'},
    {label:'Our Impact',href:'/about/our-impact',description:'Explore the public-benefit outcomes NORTH intends to support through research and health.'},
    {label:'Our Focus Area',href:'/about/our-focus-area',description:'Discover our proposed clinical, biomedical and public-health research priorities.'},
    {label:'Our Peoples',href:'/about/our-peoples',description:'Meet our proposed leadership and understand our approach to responsible stewardship.'},
    {label:'Join board',href:'/about/join-board',description:'Institutional enquiries about NORTH’s proposed governance and future participation.'},
    {label:'Contact us',href:'/contact',description:'Information about institutional, research and academic enquiries.'},
  ]},
  {label:'Research',href:'/research',menu:'research',items:[
    {label:'Research priorities',href:'/research',description:'Explore NORTH’s proposed clinical, biomedical and public-health research direction.'},
    {label:'Research projects',href:'/research/projects',description:'A dedicated directory for approved projects and their scientific objectives.'},
    {label:'Publications',href:'/research/publications',description:'Browse verified scientific publications and research outputs as they become available.'},
  ]},
  {label:'Programmes',href:'/programmes',menu:'programmes',items:[
    {label:'All programmes',href:'/programmes',description:'Discover our proposed pathways for scientific education, training and community health.'},
    {label:'Community initiatives',href:'/programmes/community-initiatives',description:'Follow announced activities, ongoing initiatives, photographs and community updates.'},
  ]},
  {label:'Collaborations',href:'/collaborations'},
  {label:'News & insights',href:'/news'},
  {label:'Careers',href:'/careers'},
];
