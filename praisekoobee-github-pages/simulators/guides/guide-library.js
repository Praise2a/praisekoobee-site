(function(){
  'use strict';
  document.querySelectorAll('[data-guide-print]').forEach(function(button){button.addEventListener('click',function(){window.print()})});
  var form=document.getElementById('sg-search'),query=document.getElementById('sg-query'),status=document.getElementById('sg-status');
  if(!form||!query||!status)return;
  var cards=Array.from(document.querySelectorAll('[data-guide-id]')),groups=Array.from(document.querySelectorAll('.sg-group'));
  function update(){var q=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean),n=0;cards.forEach(function(card){var text=card.textContent.toLowerCase();card.hidden=!q.every(function(term){return text.includes(term)});if(!card.hidden)n++});groups.forEach(function(group){group.hidden=!group.querySelector('[data-guide-id]:not([hidden])')});status.textContent=n+' of '+cards.length+' guides'+(n===0?' · Try another search term.':'')}
  form.hidden=false;form.addEventListener('submit',function(event){event.preventDefault();update()});query.addEventListener('input',update);document.getElementById('sg-clear').addEventListener('click',function(){query.value='';update();query.focus()});update();
})();
