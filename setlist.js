/* 공연 순서예요. 정해지면 순서대로 채워 넣어요.
   예: {title:'곡명 또는 공연 이름', who:'팀 이름', genre:'밴드'}
   학번은 넣지 않아요. 공개 사이트라 이름과 학번이 같이 보이면 안 돼요.
   사이트(index.html)와 무대 담당 페이지(admin.html)가 같이 써요. */
window.SETLIST = {
  1: [],
  2: []
};

/* 미리 보기 (?live=demo): 명단이 비어 있으면 가짜 팀으로 채워서 공연 진행 화면을 볼 수 있어요 */
(function(){
  if(!/[?&]live=demo(&|$)/.test(location.search)) return;
  [1,2].forEach(function(p){
    if(window.SETLIST[p].length) return;
    for(var i=1;i<=10;i++) window.SETLIST[p].push({title:p+'부 공연 '+i, who:'미리 보기 팀 '+i, genre:['밴드','댄스','노래','마술'][i%4]});
  });
})();
