type Email = 'wuxifei2016@gmail.com' | '2020@88.com' | 'xfwu@conviva.com' | 'xifei_wu@qq.com';

export const emails: {
  [emails in Email]: Email;
} = {
  'wuxifei2016@gmail.com': 'wuxifei2016@gmail.com',
  '2020@88.com': '2020@88.com',
  'xfwu@conviva.com': 'xfwu@conviva.com',
  'xifei_wu@qq.com': 'xifei_wu@qq.com',
};
