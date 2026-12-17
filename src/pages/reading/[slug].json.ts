import { manuscripts } from "../../data/blogs";
export function getStaticPaths() {
  return Object.keys(manuscripts).map((slug) => ({ params: { slug } }));
}
export async function GET({ params }: { params: { slug: string } }) {
  return Response.json(await manuscripts[params.slug].compiledContent());
}
