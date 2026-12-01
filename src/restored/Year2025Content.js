import React from 'react';
import { tracks } from '../archiveData';
import { MemoryCard } from '../ChristmasBits';
export default function Year2025Content(){return <div className="content-layout"><div className="content-main"><h2 className="title">2025<br/>we prayed to archangel algorithm for sugarcoated christmas reveries</h2><a className="playlist-button" href="https://open.spotify.com/playlist/0E7NMDAxrEIz2vvQGgUUJq" target="_blank" rel="noreferrer">Spotify ↗</a><MemoryCard year={2025}/><p className="text">✶ ✧ ❄ ✶ ✧ ✶<br/>{tracks[2025].map(t=><React.Fragment key={t}>{t}<br/></React.Fragment>)}</p><img className="angel-inline" width="300" src={process.env.PUBLIC_URL+'/4.png'} alt="Engel aus dem Jahr 2025"/></div></div>}
