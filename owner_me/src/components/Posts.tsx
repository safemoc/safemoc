import { useState } from 'react';
import { posts } from '../data/posts';
import note from '../../assets/images/post-note.png';
import project from '../../assets/images/post-project.png';
import palette from '../../assets/images/post-palette.png';
const images: Record<string,string> = {'post-note.png':note,'post-project.png':project,'post-palette.png':palette};
export function Posts() {
  const [category,setCategory] = useState('全部');
  const [selected,setSelected] = useState<(typeof posts)[number] | null>(null);
  const filters=['全部',...new Set(posts.map(x=>x.type))];
  return <section id="posts" className="content-section"><div className="section-title"><h2>我还有话说</h2><div className="filters">{filters.map(filter=><button key={filter} aria-pressed={category===filter} onClick={()=>setCategory(filter)}>{filter}</button>)}</div></div>
    {posts.filter(x=>category==='全部'||category===x.type).map(post=><article className="post" key={post.title}><img src={images[post.image]} alt=""/><div><button className="post-title" onClick={()=>setSelected(post)}>{post.title}</button><p>{post.summary}</p></div><span>{post.type} · {post.date}</span></article>)}
    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><article className="modal" role="dialog" aria-modal="true" aria-label={selected.title} onClick={evt=>evt.stopPropagation()}><button className="close" aria-label="关闭" onClick={()=>setSelected(null)}>×</button><h2>{selected.title}</h2><p className="post-body">{selected.body}</p></article></div>}
  </section>;
}
