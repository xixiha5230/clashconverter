/**
 * Built-in Loyalsoldier/clash-rules template variants.
 * Template files live under templates/loyalsoldier/ and are read server-side.
 * Keys remain stable so previously-created subscriptions continue to render.
 */

export interface AclTemplateVariant {
  key: string;
  file: string;
  label: string;
  desc: string;
}

export const ACL_TEMPLATE_VARIANTS: readonly AclTemplateVariant[] = [
  {
    key: 'mini-multicountry',
    file: 'Loyalsoldier_Online_Mini_MultiCountry.ini',
    label: 'Loyalsoldier Mini MultiCountry',
    desc: '精简版多国家分组，使用 Loyalsoldier 规则集',
  },
  {
    key: 'mini',
    file: 'Loyalsoldier_Online_Mini.ini',
    label: 'Loyalsoldier Mini',
    desc: '精简版，使用 Loyalsoldier 规则集',
  },
  {
    key: 'multicountry',
    file: 'Loyalsoldier_Online_MultiCountry.ini',
    label: 'Loyalsoldier MultiCountry',
    desc: '多国家分组，使用 Loyalsoldier 规则集',
  },
  {
    key: 'full',
    file: 'Loyalsoldier_Online_Full.ini',
    label: 'Loyalsoldier Full',
    desc: '完整版分组，使用 Loyalsoldier 规则集',
  },
  {
    key: 'full-netflix',
    file: 'Loyalsoldier_Online_Full_Media.ini',
    label: 'Loyalsoldier Full Media',
    desc: '完整版媒体分组，使用 Loyalsoldier 规则集',
  },
  {
    key: 'mini-adblockplus',
    file: 'Loyalsoldier_Online_Mini_Reject.ini',
    label: 'Loyalsoldier Mini Reject',
    desc: '精简版，使用 Loyalsoldier 拦截列表',
  },
];

export type AclTemplateKey = (typeof ACL_TEMPLATE_VARIANTS)[number]['key'];

export function getAclTemplateVariant(key: string): AclTemplateVariant | undefined {
  return ACL_TEMPLATE_VARIANTS.find((v) => v.key === key);
}
