import { FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'

// Public counts the page can show. Edit the figures here when they change.
// Instagram followers are the public rounded figure. Views are a published reel's play count.
// The other figures are profile totals.
export const socials = [
  {
    id: 'instagram',
    name: 'Instagram',
    icon: FaInstagram,
    avatar: '/avatars/instagram.jpg',
    handle: '@archieauburn',
    stats: [
      { value: '10.1k', label: 'followers' },
      { value: '245k', label: 'views' },
    ],
    tags: ['apps', 'motion'],
    url: 'https://www.instagram.com/archieauburn/',
  },
  {
    id: 'github',
    name: 'GitHub',
    icon: FaGithub,
    avatar: '/avatars/github.png',
    handle: 'soloiaros',
    stats: [
      { value: '46', label: 'followers' },
      { value: '167', label: 'stars' },
    ],
    tags: ['shaders', 'web'],
    url: 'https://github.com/soloiaros',
  },
  {
    id: 'x',
    name: 'X',
    icon: FaXTwitter,
    avatar: '/avatars/x.jpg',
    handle: '@archieauburn',
    stats: [
      { value: '2,752', label: 'followers' },
      { value: '57', label: 'posts' },
    ],
    tags: ['apps', 'builds'],
    url: 'https://x.com/archieauburn',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: FaLinkedinIn,
    avatar: '/avatars/linkedin.jpg',
    handle: 'soloiaros',
    stats: [{ value: '475', label: 'followers' }],
    tags: ['apps', 'hackathons'],
    url: 'https://www.linkedin.com/in/soloiaros/',
  },
] as const

export type Social = (typeof socials)[number]
