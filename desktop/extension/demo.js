function updateDemo() {
  const answers = [...document.querySelectorAll('input:checked')];
  const correct = Number(document.querySelector('[name="q1"]:checked')?.value === 'B')
    + Number(document.querySelector('[name="q2"]:checked')?.value === 'C');
  document.getElementById('demoStatus').textContent = `已填答：${answers.length} / 2；示例校验：${correct} / 2`;
}
document.querySelectorAll('.answerBg').forEach(option => {
  option.addEventListener('click', () => { option.querySelector('input').checked = true; updateDemo(); });
});
document.addEventListener('change', updateDemo);