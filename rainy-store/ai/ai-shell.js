/* Shared footer build-receipt & floating street-mode entry for AI Control Room pages.
 * The top header & [data-theme-switch] stay in static HTML for zero-JS resilience
 * and immediate theme.js mounting.
 */
const PAGE_RECEIPTS = {
  home: { agents: 'Planner · UI Architect · Verifier', checks: '本地全路由 + 昼夜主题 + 320/390/1440px 检查', version: '2026-11-26 · local-ai-v1' },
  ask: { agents: 'RAG Architect · Guardrail Engineer', checks: '公开语料边界 + 注入拦截 + 路由轨迹展示', version: '2026-11-26 · local-ai-v1' },
  cases: { agents: 'Docs Auditor · Replay Builder', checks: '5 案例 7 维结构 + 3 段脱敏回放 + 实测截图', version: '2026-11-26 · local-ai-v1' },
  stack: { agents: 'Orchestration Designer', checks: '模型路由筛选 + 4 编排模式图谱', version: '2026-11-26 · local-ai-v1' },
  lab: { agents: 'Creative Coder · Agent Designer', checks: '实时粒子映射 + 三楼参数直传 + Playground 回放', version: '2026-11-26 · local-ai-v1' },
  status: { agents: 'Release Auditor · QA Engineer', checks: '历史公网记录 + 本地实时自检脚本', version: '2026-11-26 · local-ai-v1' },
  notes: { agents: 'Technical Writer · Knowledge Curator', checks: '5 篇方法论笔记 + 与数字分身语料闭环', version: '2026-11-26 · local-ai-v1' }
};

export function mountAIShell(pageId, rootPrefix = './') {
  const footerSlot = document.getElementById('ai-footer');
  if (footerSlot) {
    const info = PAGE_RECEIPTS[pageId] || PAGE_RECEIPTS.home;
    footerSlot.className = 'ai-footer';
    footerSlot.innerHTML = `
      <div class="ai-wrap">
        <div class="ai-footer-inner">
          <div>
            <strong style="color:var(--ai-cream);font-weight:500;">云轩小站 · 二楼工作室 · AI 工程档案</strong>
            <span style="margin-left:10px;">整栋楼入口：</span>
            <a href="${rootPrefix}street/" style="color:var(--ai-amber);margin-inline:6px;">三层街区</a>·
            <a href="${rootPrefix}ai/" style="color:var(--ai-mint);margin-inline:6px;">AI 工程档案</a>·
            <a href="${rootPrefix}noise/" style="color:var(--ai-mint);margin-inline:6px;">3F 噪音乐园</a>·
            <a href="${rootPrefix}studio/" style="color:var(--ai-mint);margin-inline:6px;">2F 工作室</a>·
            <a href="${rootPrefix}site/" style="color:var(--ai-mint);margin-inline:6px;">1F videoPick</a>
          </div>
          <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
            <a href="https://github.com/mhqamx" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">辽ICP备2026025697号-1</a>
          </div>
        </div>
        <details class="ai-receipt">
          <summary>
            <span><span style="color:var(--ai-ok);">●</span> 构建凭证（Build Receipt）· 本页由多 Agent 协作构建并经过自动化核验</span>
            <span style="color:var(--ai-amber);">展开详情 ▾</span>
          </summary>
          <div class="ai-receipt-body">
            <div><strong style="color:var(--ai-cream);display:block;">协作角色</strong>${info.agents}</div>
            <div><strong style="color:var(--ai-cream);display:block;">验证覆盖</strong>${info.checks}</div>
            <div><strong style="color:var(--ai-cream);display:block;">构建标记</strong>${info.version}（本地升级预览）</div>
            <div><strong style="color:var(--ai-cream);display:block;">完整证据</strong><a href="${rootPrefix}status/" style="color:var(--ai-mint);text-decoration:underline;">前往站点自运维与验证面板 →</a></div>
          </div>
        </details>
      </div>
    `;
  }

  if (!document.querySelector('.ai-street-fab')) {
    const fab = document.createElement('a');
    fab.className = 'ai-street-fab';
    fab.href = `${rootPrefix}street/`;
    fab.setAttribute('aria-label', '下楼回到夜灯街区');
    fab.innerHTML = `<span aria-hidden="true" style="color:var(--ai-amber);font-size:15px;">✳</span><span>← 回到夜灯街景</span>`;
    document.body.append(fab);
  }
}
