import {compare, limit, timestamp} from './compare.mjs';

const copy = {
  product:['ファイル版の確認','FILE VERSION CHECK','文件版本检查'],
  title:['で、どれが最新版？','Which one is final?','哪个才是最新版？'],
  intro:['名前が違っても、中身が同じファイルをまとめます。更新日時を手がかりに候補を確認できます。','Group files with identical contents, then compare their modification times.','将内容相同的文件归为一组，再比较修改时间。'],
  drop:['ファイルをまとめてドロップ','Drop your files here','将文件一起拖到这里'],
  choose:['ファイルを選択','Choose files','选择文件'],
  limits:['最大10件 ／ 1件20 MB ／ 合計100 MB','Up to 10 files · 20 MB each · 100 MB total','最多10个文件 · 每个20 MB · 共100 MB'],
  result:['比較結果','Comparison results','比较结果'],
  clear:['クリア','Clear','清除'],
  empty:['ファイルを選ぶと、ここに結果が表示されます。','Choose files to see the results here.','选择文件后将在这里显示结果。'],
  local:['この端末の中だけで比較します。','Files are compared on this device.','文件仅在此设备上进行比较。'],
  privateFiles:['ファイル名も中身もネットに送りません。\n比較にAIは使いません。','File names and contents stay on your device. The comparison uses no AI.','文件名和内容都不会上传。比较过程不使用 AI。'],
  note:['更新日時は端末が提供する値で、コピーなどで変わることがあります。承認済みの最終版かどうかは判定できません。','Modification times come from your device and can change when copying. They cannot establish which version was approved.','修改时间由设备提供，复制等操作可能改变时间。无法据此确认获批的最终版本。'],
  count:['10件以内に減らして選び直してください。','Select 10 files or fewer.','请重新选择，最多10个文件。'],
  size:['20 MBを超えるファイルを除いて選び直してください。','Remove files larger than 20 MB and retry.','请移除大于20 MB的文件后重试。'],
  total:['合計100 MB以内になるよう選び直してください。','Select files totaling at most 100 MB.','请重新选择，总大小不能超过100 MB。'],
  busy:['照合中…','Comparing…','正在比较…'],
  done:['内容の種類','Distinct contents','不同内容数量'],
  group:['内容','Content','内容'],
  newest:['更新日時が新しい候補','Newest timestamp','修改时间最新的候选'],
  unknown:['日時不明','Unknown time','时间未知'],
  failed:['未判定（読み込み・照合失敗）','Unclassified (read or comparison failed)','未判定（读取或比较失败）'],
  unsupported:['Web Crypto が利用できません。localhost で開いてください。','Web Crypto unavailable. Open using localhost.','Web Crypto 不可用，请通过 localhost 打开。'],
  directory:['フォルダ内のファイルを個別に選択してください。','Select individual files inside the folder.','请单独选择文件夹内的文件。']
};
const el = id => document.getElementById(id);
const picker = el('files');
const languageButtons = document.querySelectorAll('[data-lang]');
let language = 'ja';
const languages = ['ja','en','zh'];
const t = key => copy[key][languages.indexOf(language)];
let revision = 0;
let state = 'empty';
let result;
function node(tag, value, className) {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}
function render() {
  document.documentElement.lang = language;
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  }
  document.querySelectorAll('[data-t]').forEach(item => item.textContent = t(item.dataset.t));
  el('clear').hidden = state === 'empty';
  el('status').textContent = state === 'done' ? t('done') + ' · ' + result.groups.length : t(state);
  const rows = el('rows');
  rows.replaceChildren();
  if (!result) return;
  const dates = result.groups.flat().map(timestamp).filter(value => value !== null);
  const latest = Math.max(...dates);
  const sections = [...result.groups, result.failed];
  sections.forEach((files, index) => {
    if (!files.length) return;
    const failed = index === result.groups.length;
    const section = node('div','','group');
    section.append(node('b', failed ? t('failed') : t('group') + ' ' + (index + 1) + ' · ×' + files.length));
    for (const file of files) {
      const time = timestamp(file);
      const row = node('div','','row');
      row.append(node('strong', file.name));
      if (!failed && time === latest) row.append(node('span',t('newest'),'candidate'));
      const date = time === null ? t('unknown') : new Intl.DateTimeFormat(language,{
        year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3
      }).format(time);
      row.append(node('small',file.size.toLocaleString(language) + ' B · ' + date));
      section.append(row);
    }
    rows.append(section);
  });
}
function reset(next) {
  revision++;
  result = undefined;
  picker.value = '';
  state = next;
  render();
}
async function run(files) {
  if (!files.length) return;
  reset(limit(files) || (crypto.subtle ? 'busy' : 'unsupported'));
  if (state !== 'busy') return;
  const current = revision;
  const output = await compare(files, () => current === revision);
  if (current !== revision) return;
  result = output;
  state = 'done';
  render();
}
el('choose').onclick = () => picker.click();
picker.onchange = () => run([...picker.files]);
el('clear').onclick = () => reset('empty');
for (const button of languageButtons) {
  button.onclick = () => {
    language = button.dataset.lang;
    render();
  };
}
const drop = el('drop');
window.addEventListener('dragover', event => event.preventDefault());
window.addEventListener('drop', event => event.preventDefault());
drop.ondragover = () => drop.classList.add('over');
drop.ondragleave = () => drop.classList.remove('over');
drop.ondrop = event => {
  event.preventDefault();
  drop.classList.remove('over');
  if ([...event.dataTransfer.items].some(item => item.webkitGetAsEntry?.()?.isDirectory)) return reset('directory');
  run([...event.dataTransfer.files]);
};
window.addEventListener('pagehide', () => reset('empty'));
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
