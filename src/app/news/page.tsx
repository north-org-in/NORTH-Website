import { PageHero,Section } from '@/components/layout';
import { NewsDirectory } from '@/components/directories';
import { getNewsArticles } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
export const metadata=pageMetadata('News & insights','Verified institutional announcements and updates from NORTH.','/news');
export default function News(){return <><PageHero eyebrow="News & insights" title="Ideas, perspectives and what comes next." description="Follow NORTH’s institutional development and future scientific activities through verified announcements and updates."/><Section><NewsDirectory records={getNewsArticles()}/></Section></>}
