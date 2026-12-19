import { articleEntryTags, getPublishedArticleEntries } from './article-feed';
import { getPublishedPosts } from './posts';
import { buildTaxonomyTerms, categoryPath, tagPath, type TaxonomyTerm } from './taxonomy-model';

export { categoryPath, tagPath };
export type Category = TaxonomyTerm;

export async function getCategories(): Promise<Category[]> {
  const posts = await getPublishedPosts();
  return buildTaxonomyTerms(
    posts.map((post) => post.data.category),
    '文章分类',
  );
}

export async function getTags(): Promise<TaxonomyTerm[]> {
  const entries = await getPublishedArticleEntries();
  return buildTaxonomyTerms(
    entries.flatMap((entry) => articleEntryTags(entry)),
    '文章标签',
  );
}
