import type { SiteConfig } from '../types/site';

export const site: SiteConfig = {
  name: '狐栈记',
  englishName: "Charlie's Blog",
  description: '记录工具与工程实践',
  url: 'https://jiangbyte.cn/',
  defaultOgImage: '/img/avatar.webp',
  keywords: ['狐栈记', 'Charlie', '工具', '工程实践', '嵌入式', '运维', '源码阅读'],
  locale: 'zh-CN',
  timeZone: 'Asia/Shanghai',
  logo: {
    text: '狐',
    image: '/img/logo-fox.svg',
    favicon: '/img/logo-fox.svg',
  },
  author: {
    name: 'Charlie',
    avatarText: 'C',
    avatarImage: '/img/avatar.webp',
    bio: '全栈 / 嵌入式 / ACG / INFJ',
  },
  contentLicense: {
    enabled: true,
    label: '内容版权声明',
    labelEn: 'Copyright Notice',
    text: '本文版权归 Charlie 所有。转载请注明作者和原文链接，未经许可不得用于商业用途。许可协议：',
    textEn:
      'Copyright © Charlie. When reposting, please credit the author and link to the original article. Commercial use is prohibited without permission. License:',
    name: 'CC BY-NC 4.0',
    url: 'https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans',
  },
  menu: [
    {
      label: 'GitHub',
      href: 'https://github.com/jiangbyte',
      icon: { type: 'iconpark', name: 'github' },
    },
    {
      label: 'Gitee',
      href: 'https://gitee.com/jiangbyte',
      icon: { type: 'file', path: 'src/icons/gitee.svg' },
    },
  ],
  footer: {
    copyright: '© 2026 狐栈记 All Rights Reserved.',
    icp: {
      number: '黔ICP备2026018565号-1',
      href: 'https://beian.miit.gov.cn/',
    },
    police: {
      number: '贵公网安备52260102556648号',
      href: 'https://beian.mps.gov.cn/#/query/webSearch?code=52260102556648',
      icon: '/img/beian.png',
    },
  },
};
