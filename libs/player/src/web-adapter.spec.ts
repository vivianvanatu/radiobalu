import {it,expect,vi} from 'vitest';
import {WebAdapter} from './web-adapter';
import {PlayerController} from './player-controller';
class Media extends EventTarget{
 src='';preload='';volume=1;paused=false;error:{code:number}|null=null;
 load=vi.fn(()=>{this.dispatchEvent(new Event('pause'));this.error=null});
 play=vi.fn(async()=>{if(this.error)throw new DOMException('Failed resource','NotSupportedError');this.dispatchEvent(new Event('playing'))});
 pause=vi.fn(()=>this.dispatchEvent(new Event('pause')));
 removeAttribute=vi.fn();
}
it('reloads a sticky failed resource on explicit retry without treating reset pause as user intent',async()=>{
 const media=new Media(),controller=new PlayerController(new WebAdapter(media as unknown as HTMLAudioElement));
 controller.setSource('https://station/live');await controller.play();expect(media.load).not.toHaveBeenCalled();
 media.error={code:4};media.dispatchEvent(new Event('error'));await controller.play();
 expect(media.load).toHaveBeenCalledTimes(1);expect(controller.state$.value).toBe('playing');expect(controller.intent).toBe(true);controller.dispose();
});
it('automatically reloads after a rejected initial media request, and explicit pause cancels retries',async()=>{
 vi.useFakeTimers();const media=new Media(),controller=new PlayerController(new WebAdapter(media as unknown as HTMLAudioElement));
 try{
 media.play.mockImplementationOnce(async()=>{media.error={code:4};media.dispatchEvent(new Event('error'));throw new DOMException('Temporary HTTP failure','NotSupportedError')});
 controller.setSource('https://station/live');await controller.play();expect(controller.state$.value).toBe('error');
 await vi.advanceTimersByTimeAsync(5000);expect(media.load).toHaveBeenCalledTimes(1);expect(controller.state$.value).toBe('playing');
 media.error={code:4};media.dispatchEvent(new Event('error'));controller.pause();await vi.advanceTimersByTimeAsync(6000);expect(media.play).toHaveBeenCalledTimes(2);expect(controller.state$.value).toBe('paused');
 }finally{controller.dispose();vi.useRealTimers()}
});
it('keeps an explicit pause when a reloaded play promise resolves late',async()=>{
 const media=new Media(),controller=new PlayerController(new WebAdapter(media as unknown as HTMLAudioElement));
 media.error={code:4};let finish!:()=>void;media.play.mockImplementationOnce(()=>new Promise<void>(resolve=>{finish=resolve}));
 const pending=controller.play();controller.pause();finish();await pending;expect(controller.intent).toBe(false);expect(controller.state$.value).toBe('paused');controller.dispose();
});

it('honors a system pause while a reset play promise is still pending',async()=>{
 const media=new Media(),controller=new PlayerController(new WebAdapter(media as unknown as HTMLAudioElement));
 media.error={code:4};let finish!:()=>void;media.play.mockImplementationOnce(()=>new Promise<void>(resolve=>{finish=resolve}));
 const pending=controller.play();media.dispatchEvent(new Event('pause'));finish();await pending;
 expect(controller.intent).toBe(false);expect(controller.state$.value).toBe('paused');controller.dispose();
});
