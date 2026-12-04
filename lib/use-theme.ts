'use client';
import {useEffect,useState} from 'react';
export type Theme='system'|'light'|'dark';
export function useTheme(){
 const [theme,setTheme]=useState<Theme>(()=>{try{const saved=localStorage.getItem('nashe.theme');return saved==='dark'||saved==='light'?saved:'system'}catch{return 'system'}});
 useEffect(()=>{const media=matchMedia('(prefers-color-scheme: dark)');const apply=()=>{document.documentElement.dataset.theme=theme==='system'?(media.matches?'dark':'light'):theme;try{localStorage.setItem('nashe.theme',theme)}catch{}};apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply)},[theme]);
 return [theme,setTheme] as const;
}
