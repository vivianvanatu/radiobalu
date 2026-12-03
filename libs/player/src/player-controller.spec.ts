import {describe,it,expect,vi} from 'vitest';import {PlayerController} from './player-controller';import type {AudioEvent,PlaybackAdapter} from './playback-adapter';
class Fake implements PlaybackAdapter{volumeSupported=true;handler=(event:AudioEvent)=>{};load=vi.fn();play=vi.fn(async()=>{});pause=vi.fn();stop=vi.fn();setVolume=vi.fn();dispose=vi.fn();listen(fn:(event:AudioEvent)=>void){this.handler=fn;return()=>{this.handler=()=>{}}}}
describe('playback owner',()=>{
 it('treats a system pause as a pause intent that network recovery cannot override',async()=>{const a=new Fake(),c=new PlayerController(a);await c.play();a.handler('playing');a.handler('pause');c.networkChanged(true);expect(c.intent).toBe(false);expect(c.state$.value).toBe('paused');expect(a.play).toHaveBeenCalledTimes(1);c.dispose()});

 it('ignores a late play promise and cancels retry after pause',async()=>{vi.useFakeTimers();try{const a=new Fake();let finish!:()=>void;a.play.mockImplementationOnce(()=>new Promise<void>(resolve=>{finish=resolve}));const c=new PlayerController(a);const pending=c.play();c.pause();finish();await pending;expect(c.state$.value).toBe('paused');await c.play();a.handler('error');c.pause();await vi.advanceTimersByTimeAsync(6000);expect(a.play).toHaveBeenCalledTimes(2);c.dispose()}finally{vi.useRealTimers()}});
 it('retries network recovery only under active user intent',async()=>{const a=new Fake(),c=new PlayerController(a);await c.play();c.networkChanged(false);expect(c.state$.value).toBe('offline');c.networkChanged(true);expect(a.play).toHaveBeenCalledTimes(2);c.pause();c.networkChanged(true);expect(a.play).toHaveBeenCalledTimes(2);c.dispose()});

 it('waits for actual playing and ignores metadata source refresh',async()=>{const a=new Fake(),c=new PlayerController(a);c.setSource('https://station/live');c.setSource('https://station/live');expect(a.load).toHaveBeenCalledTimes(1);await c.play();expect(c.state$.value).toBe('loading');a.handler('playing');expect(c.state$.value).toBe('playing')});
 it('does not resume from stale events after user stop',async()=>{const a=new Fake(),c=new PlayerController(a);await c.play();c.stop();a.handler('playing');expect(c.state$.value).toBe('idle');expect(c.intent).toBe(false)});
 it('does not report failed play as a start',async()=>{const a=new Fake(),report=vi.fn();a.play.mockRejectedValue(Error('blocked'));const c=new PlayerController(a,report);await c.play();expect(c.state$.value).toBe('error');expect(report).not.toHaveBeenCalledWith('playback_start')});
 it('does not double count rebuffering',async()=>{const a=new Fake(),report=vi.fn(),c=new PlayerController(a,report);await c.play();a.handler('playing');a.handler('waiting');a.handler('playing');expect(report.mock.calls.filter(v=>v[0]==='playback_start')).toHaveLength(1)});
});


it('does not automatically retry an autoplay permission denial',async()=>{
 vi.useFakeTimers();const a=new Fake(),c=new PlayerController(a);
 try{a.play.mockRejectedValue(new DOMException('User gesture required','NotAllowedError'));await c.play();await vi.advanceTimersByTimeAsync(6000);expect(c.intent).toBe(false);expect(c.state$.value).toBe('error');expect(a.play).toHaveBeenCalledTimes(1)}finally{c.dispose();vi.useRealTimers()}
});
