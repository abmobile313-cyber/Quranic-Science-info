
/* live class <-> AI course: class n = AI lesson of week ceil(n/6), day ((n-1)%6)+1 (6 classes a week, Sunday off) */
(function(){var P={"tajweed-class":"t","arabic-speaking-class":"a"},A={"t":"tajweed","a":"arabic"};
function aiId(course,cls){var p=P[course];if(!p||!cls)return"";if(cls.ai)return cls.ai;var n=+cls.n||0;if(n<1||n>72)return"";var w=Math.ceil(n/6),d=(n-1)%6+1;return p+"-w"+(w<10?"0":"")+w+"d"+d}
window.qsAiId=aiId;
window.qsAiBtn=function(course,cls,teacher){var id=aiId(course,cls);if(!id)return"";return'<a class="btn sm" style="border-color:rgba(44,196,242,.5)" href="/ai/#'+(teacher?"plan="+A[id[0]]:"lesson="+id)+'" target="_blank" rel="noopener" title="'+(teacher?"Same lesson in the AI course: points, Arabic, questions, homework":"Practise today\u2019s class in the AI course: qari, quiz, homework")+'"><span>'+(teacher?"\ud83d\udcd8 AI plan":"\ud83e\udd16 AI practice")+'</span></a>'};
window.qsPlanBtn=function(course){var c=course?A[P[course]]:null;if(course&&!c)return"";return'<p style="margin:8px 0 0"><a class="btn sm" style="border-color:rgba(44,196,242,.5)" href="/ai/#plan='+(c||"tajweed")+'" target="_blank" rel="noopener"><span>\ud83d\udcd8 Daily lesson plan (same as the AI course)</span></a></p>'};
window.qsAiCell=function(u,course){var p=P[course];if(!p)return"";var ai=u&&u.ai||{},ks=Object.keys(ai).filter(function(k){return k.indexOf(p+"-w")===0});if(!ks.length)return'<span class="hint">\u2013</span>';var s=0,n=0;ks.forEach(function(k){var r=ai[k]||{};if(r.n){s+=r.s||0;n+=r.n}});return'<span class="pa p" title="AI lessons finished \u00b7 quiz score">'+ks.length+" \u2713"+(n?" \u00b7 "+Math.round(s/n*100)+"%":"")+"</span>"};
})();
