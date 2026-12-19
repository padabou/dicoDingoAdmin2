// component

// ----------------------------------------------------------------------

import SvgColor from '../../../designComponents/svg-color';

const icon = (name) => (

  <SvgColor
    src={`${import.meta.env.VITE_APP_BASENAME ? '/' + import.meta.env.VITE_APP_BASENAME : ''}/assets/icons/navbar/${name}.svg`}
    sx={{ width: 1, height: 1 }}
  />
);
const navConfig = [

    {
        title: 'Home',
        path: '/home',
        icon: icon('ic_analytics'),
    },
  {
    title: 'Articles',
    path: '/articles',
    icon: icon('ic_blog'),
  },
  {
    title: 'Sitemap Check',
    path: '/articles?sitemapAdded=false&enabled=true',
    icon: icon('ic_blog'),
  },
  {
    title: 'Sitemap',
    path: '/sitemaps',
    icon: icon('ic_cart'),
  },
  {
    title: 'Types',
    path: '/types',
    icon: icon('ic_horse'),
  },
  {
    title: 'Hubs',
    path: '/hubs',
    icon: icon('ic_blog'),
  },
  {
    title: 'Glossaire',
    path: '/glossary',
    icon: icon('ic_blog'),
  },
  {
    title: 'Liens keywords',
    path: '/keyword-links',
    icon: icon('ic_blog'),
  },
  {
    title: 'Message',
    path: '/messages',
    icon: icon('ic_notification_mail'),
  },
  {
    title: 'Export',
    path: '/export',
    icon: icon('ic_blog'),
  },
  {
    title: 'Utilisateur',
    path: '/user',
    icon: icon('ic_user'),
  },
];

export default navConfig;
