import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { loadAclTemplate } from '../load';
import { parseAclIni } from '../parser';
import { renderSubscriptionYaml } from '../renderer';
import { ACL_TEMPLATE_VARIANTS } from '../variants';
import type { ProxyNode } from '../../types';

const template = `[custom]
ruleset=🎯 全球直连,[]DOMAIN-SUFFIX,ctripcorp.com
ruleset=DIRECT,https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/applications.txt|classical
ruleset=DIRECT,https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/direct.txt|domain
ruleset=DIRECT,https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/cncidr.txt|ipcidr
ruleset=🚀 节点选择,https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/proxy.txt|domain
ruleset=🐟 漏网之鱼,[]FINAL
custom_proxy_group=🚀 节点选择\`select\`.*
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择
`;

const proxy: ProxyNode = {
  name: 'Test Node',
  type: 'ss',
  server: '192.0.2.1',
  port: 443,
  cipher: 'aes-256-gcm',
  password: 'test-password',
};

describe('Loyalsoldier subscription templates', () => {
  it('parses native provider behaviors', () => {
    const parsed = parseAclIni(template);

    expect(parsed.ruleSets.find((rule) => rule.payload.includes('/direct.txt'))).toMatchObject({
      providerBehavior: 'domain',
    });
    expect(parsed.ruleSets.find((rule) => rule.payload.includes('/cncidr.txt'))).toMatchObject({
      providerBehavior: 'ipcidr',
    });
  });

  it('renders native providers and keeps company domains first', () => {
    const output = renderSubscriptionYaml([proxy], template, { enableDns: false });

    expect(output).toContain('behavior: domain');
    expect(output).toContain('behavior: ipcidr');
    expect(output).toContain('format: yaml');
    expect(output).toContain('loyalsoldier-direct:');
    expect(output).toContain('path: ./ruleset/loyalsoldier-direct.yaml');
    expect(output.indexOf('DOMAIN-SUFFIX,ctripcorp.com')).toBeLessThan(
      output.indexOf('RULE-SET,loyalsoldier-applications')
    );
    expect(output).not.toContain('|domain');
  });

  it('ships every variant without hardcoded company IP rules', () => {
    for (const variant of ACL_TEMPLATE_VARIANTS) {
      const content = loadAclTemplate(variant.key);
      expect(content).toContain('Loyalsoldier/clash-rules');
      expect(content).toContain('DOMAIN-SUFFIX,ctripcorp.com');
      expect(content).not.toContain('ACL4SSR/ACL4SSR');
      expect(content).not.toContain('IP-CIDR,60.204.73.');
      expect(content).not.toContain('IP-CIDR,162.14.145.');

      const output = renderSubscriptionYaml([proxy], content, { enableDns: false });
      const config = parse(output) as {
        rules: string[];
        'proxy-groups': Array<{ name: string }>;
      };
      const groupNames = new Set(config['proxy-groups'].map((group) => group.name));
      for (const rule of config.rules) {
        if (!rule.startsWith('RULE-SET,')) continue;
        const target = rule.split(',')[2];
        expect(target === 'DIRECT' || target === 'REJECT' || groupNames.has(target)).toBe(true);
      }
    }
  });
});
