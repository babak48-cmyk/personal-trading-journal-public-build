/** Expand every enclosing native disclosure before focusing a missing required input.
 * A single closest('details') misses outer closed groups in nested Quick forms.
 * No field values, navigation state or persistent data are modified.
 */
export type DisclosureNode = {
  readonly parentElement:DisclosureNode|null;
  readonly tagName:string;
  open?:boolean;
};
export function openRequiredFieldDisclosures(node:DisclosureNode):number {
  let count=0;
  let parent=node.parentElement;
  while(parent){
    if(parent.tagName.toUpperCase()==='DETAILS' && !parent.open){
      parent.open=true;count++;
    }
    parent=parent.parentElement;
  }
  return count;
}

export function requiredFieldControl(target: HTMLElement): HTMLElement | null {
  const valueControl = 'input:not(:disabled):not([type="hidden"]),select:not(:disabled),textarea:not(:disabled)';
  const choiceButton = 'button:not(:disabled):not(.fieldHelpWrap *)';
  if (target.matches(valueControl) || target.matches(choiceButton)) return target;
  const visible = (control: HTMLElement) => control.getClientRects().length > 0;
  return Array.from(target.querySelectorAll<HTMLElement>(valueControl)).find(visible)
    ?? Array.from(target.querySelectorAll<HTMLElement>(choiceButton)).find(visible)
    ?? null;
}


/** A retry may run only for its newest request and exact destination.
 * Navigation never changes validation or persisted values. */
export type RequiredFocusContext = Readonly<{
 sessionId:string|null; generation:number; page:string; draftStep:number;
 draftPlanPage:number; draftZonePage:number; zoneId:string; quickMode:boolean;
 evidenceId:string|null; decisionId:string|null;
 tradeId?:string|null; sessionReviewId?:string|null; reviewGeneration?:number;
}>;
export function isCurrentRequiredFocus(
 request:number,currentRequest:number,expected:RequiredFocusContext,current:RequiredFocusContext,
):boolean {
 return request===currentRequest && expected.sessionId===current.sessionId
  && expected.generation===current.generation && expected.page===current.page
  && expected.draftStep===current.draftStep && expected.draftPlanPage===current.draftPlanPage
  && expected.draftZonePage===current.draftZonePage && expected.zoneId===current.zoneId
  && expected.quickMode===current.quickMode && expected.evidenceId===current.evidenceId
  && expected.decisionId===current.decisionId
  && expected.tradeId===current.tradeId && expected.sessionReviewId===current.sessionReviewId
  && expected.reviewGeneration===current.reviewGeneration;
}
