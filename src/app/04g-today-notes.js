/* v219: the check-in and weekend notes on Today, moved out of the forum file when the forum was removed (solo only). */
/* v28: the 30, 60 and 90-day check-ins of a finished part fall inside the next part, where Today never showed them */
function ciDueHTML(cw){
  if(!cw||cw.part<2||cw.after)return"";
  for(let q=1;q<cw.part;q++){if(placedPart(q))continue;const end=partEnd(q),A=po(po(M().after)[q]);
    for(const d of [30,60,90]){const due=onWeekday(addDays(end,d));if(iso(due)>isoToday())break;if(A[String(d)])continue;
      return $t('<div class="note-box ci-due"><span><strong>')+$f("Part {q}'s {d}-day check-in is due",{q:q,d:d})+$t("</strong> (since ")+esc(MF.format(due))+$t("): what from Part ")+q+$t(" is still running, who returned to it on their own, what blocked you, and the next target condition.</span>")
        +'<label class="tog" for="ci-due-'+q+"-"+d+'"><input type="checkbox" id="ci-due-'+q+"-"+d+'" data-checkin="'+q+":"+d+$t('"> Done</label><button class="btn ghost sm" type="button" data-ask="checkin">Run it with the Kata Coach</button></div>');}}
  return"";}
/* v30: on a Saturday or Sunday the plan has nothing due; Today says so instead of reading like a to-do list */
function weekendHTML(cw,n){const g=new Date().getDay();if((g!==0&&g!==6)||!cw||!cw.n||cw.after)return"";const nx=nextMonday();
  return $t('<p class="note-box wkend"><strong>It is the weekend.</strong> The plan runs Monday to Friday, so nothing here is due today. ')+(cw.paused?$t("Your pause ends on ")+esc(MF.format(parseD(cw.resume)))+".":(localOf(n)<12?esc(wkName(n+1))+$t(" starts on Monday, ")+esc(MF.format(nx))+".":$t("The last week of this part is done.")))+"</p>";}
