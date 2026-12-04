import { describe, expect, it, vi } from 'vitest';
import { readStandardOptionState } from './StandardOptionManager';

describe('Standard option refresh and uncertain write recovery',()=>{
  it('returns authoritative rows only after capture refresh succeeds',async()=>{
    const rows=[{id:'saved',label:'Saved label'}];
    const refresh=vi.fn(async()=>{});
    await expect(readStandardOptionState(async()=>rows,refresh)).resolves.toEqual(rows);
    expect(refresh).toHaveBeenCalledTimes(1);
  });
  it('fails closed when either catalog read or capture refresh fails',async()=>{
    const refresh=vi.fn(async()=>{throw new Error('capture unavailable')});
    await expect(readStandardOptionState(async()=>[],refresh)).rejects.toThrow('capture unavailable');
    expect(refresh).toHaveBeenCalledTimes(1);
    await expect(readStandardOptionState(async()=>{throw new Error('catalog unavailable')},refresh)).rejects.toThrow('catalog unavailable');
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
