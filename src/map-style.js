export const canvasStyle=`
:host{display:block;min-width:0;container-type:inline-size;color:var(--text,#eef4fa);font:14px/1.5 system-ui,sans-serif;--paper:var(--panel,var(--surface,#172637));--ink:var(--text,#eef4fa);--tone:var(--accent,#f5c885);--rule:var(--line,#495969);--base:var(--bg,#101c29)}
*{box-sizing:border-box}
[hidden]{display:none!important}
.frame{position:relative;isolation:isolate;background:var(--base);border:1px solid var(--rule);border-radius:15px;overflow:hidden;display:flex;flex-direction:column;height:clamp(400px,66dvh,780px);margin:8px 0;color:var(--ink)}
.frame.full{position:fixed;inset:0;height:100dvh;z-index:2147483646;border-radius:0;margin:0}
.frame.embedded{height:clamp(240px,42dvh,520px);margin:0;border-radius:12px}
.bar,.tools,.row,.foot{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.bar{padding:8px;background:var(--paper);border-bottom:1px solid var(--rule);gap:6px}
.bar .tools{flex:1}
button,input,select{font:inherit;color:inherit;min-width:0}
button{background:transparent;border:1px solid transparent;border-radius:8px;min-height:34px;padding:5px 9px;cursor:pointer;white-space:nowrap}
button:disabled{opacity:.36;cursor:default}
button:enabled:hover,button[aria-pressed=true]{background:color-mix(in srgb,var(--tone) 15%,transparent);border-color:var(--tone)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--tone);outline-offset:1px}
.primary{background:var(--tone);color:var(--base);font-weight:650}
button.primary:enabled:hover{background:var(--tone);filter:brightness(1.12)}
.outline{border-color:var(--rule)}
.stage{position:relative;overflow:hidden;flex:1;touch-action:none;user-select:none;cursor:grab;background-size:cover;background-position:center}
.stage.edit{background-image:radial-gradient(circle,var(--rule) .85px,transparent 1px);background-size:20px 20px}
.stage:active{cursor:grabbing}
.world{position:absolute;transform-origin:0 0;top:0;left:0;width:0;height:0}
svg{position:absolute;inset:0;width:1px;height:1px;overflow:visible}
.edge{fill:none;stroke-width:1.9;pointer-events:none}
.hit{stroke:transparent;stroke-width:20;fill:none;cursor:pointer;pointer-events:stroke}
.node,.caption{position:absolute;transform:translate(-50%,-50%)}
.node{width:160px;height:88px;border:1.5px solid var(--paint);border-radius:14px;display:flex;align-items:center;gap:9px;padding:10px;background:var(--paper);box-shadow:0 4px 15px #050b161c;text-align:left;white-space:normal;cursor:default;line-height:1.3}
.node[data-shape=note]{border-radius:5px}
.node.info{border-style:dashed}
.node .portrait{flex:0 0 42px;height:54px;border-radius:6px;display:grid;place-items:center;background:color-mix(in srgb,var(--paint) 16%,var(--paper));color:var(--paint);font:bold 22px serif;object-fit:cover;width:42px}
.node[data-shape=person] .portrait{height:42px;border-radius:50%}
.copy{min-width:0;display:grid;gap:4px;flex:1}
.copy>*{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.copy strong{font-size:15px}
.copy small{font-size:12px;color:var(--muted,var(--ink))}
.copy .jump{color:var(--paint);font-weight:600}
.node:enabled:hover{background:var(--paper)}
.edit .node{cursor:move}
.node.action{cursor:pointer}
.node.selected,.node:focus-visible,.node.action:hover{outline:2px solid var(--paint);outline-offset:3px}
.port{position:absolute;width:26px;height:32px;right:-15px;top:27px;display:grid;place-items:center;cursor:crosshair}
.port:after{content:"";width:10px;height:10px;border:2px solid var(--paper);border-radius:50%;background:var(--paint)}
.caption{font-size:13px;font-weight:500;max-width:112px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:3px 8px;min-height:25px;line-height:18px;border-radius:7px;background:var(--base);color:var(--paint);border:1px solid var(--rule)}
.caption.selected{border-color:var(--paint)}
.dim{opacity:.22}
.foot{border-top:1px solid var(--rule);padding:6px 10px;background:var(--paper);font-size:13px}.foot button{min-width:40px;min-height:40px}
.hint{flex:1;color:var(--muted,var(--ink));min-width:90px;overflow-wrap:anywhere}
.zoom{font-variant-numeric:tabular-nums;min-width:44px;text-align:center}
.drawer{position:absolute;right:10px;top:64px;width:min(266px,calc(100% - 20px));max-height:calc(100% - 122px);overflow:auto;overscroll-behavior:contain;padding:14px;border-radius:12px;border:1px solid var(--rule);background:var(--paper);box-shadow:0 10px 30px #0004;display:grid;gap:10px;z-index:4}
.drawer .row{justify-content:space-between}
.drawer strong{font-size:15px}
.drawer label{display:grid;gap:4px;font-size:13px;min-width:0}
input,select{width:100%;font-size:14px;border-radius:7px;border:1px solid var(--rule);background:var(--base);padding:6px 8px;min-height:36px}
input[type=color]{padding:3px;width:56px}
input[type=checkbox]{min-height:18px;width:18px;accent-color:var(--tone)}
.drawer .pick{display:grid;grid-template-columns:20px minmax(0,1fr);gap:10px;align-items:start;min-height:60px;padding:9px 10px;border:1px solid var(--rule);border-radius:9px;background:color-mix(in srgb,var(--paper) 86%,var(--base));cursor:pointer;overflow-wrap:anywhere}
.drawer .pick:has(input:checked){border-color:var(--tone);background:color-mix(in srgb,var(--tone) 9%,var(--paper))}
.drawer .pick input[type=checkbox]{display:block;flex:none;align-self:start;width:18px;height:18px;min-width:18px;min-height:18px;margin:2px 0 0;padding:0;accent-color:var(--tone)}
.pick-copy{display:grid;gap:4px;min-width:0}
.pick-heading{display:flex;align-items:baseline;gap:8px;min-width:0}
.pick-heading strong{font-size:14px;line-height:1.4;white-space:normal;overflow-wrap:anywhere}
.pick-number{flex:none;color:var(--tone);font:600 12px/1.4 ui-monospace,monospace;letter-spacing:.04em}
.pick-description,.pick-people{font-size:12px;line-height:1.5;color:var(--muted,var(--ink));white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.danger{color:var(--ink);border-color:#ce706b}
.body{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.8;max-height:35dvh;overflow:auto}
.empty{position:absolute;inset:40% 0 auto;text-align:center;pointer-events:none;color:var(--muted)}
@container(max-width:580px){
.bar{gap:3px;padding:5px}.bar .tools{flex-basis:100%;gap:3px}
button{padding:6px 8px;min-height:40px;font-size:14px}
.foot{padding:4px}.foot button{min-width:44px;min-height:44px;padding:0 8px}.zoom{min-width:50px}
.drawer{top:auto;bottom:6px;left:6px;right:6px;width:auto;max-height:53%;padding:10px}
input,select{font-size:16px;min-height:42px}
.frame{height:clamp(440px,72dvh,720px)}
.hint{font-size:12px}
}
`;
