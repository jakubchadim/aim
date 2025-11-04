import {FeedItem} from "@/types";

export function FeedItemDetail(props: FeedItem) {
    return (
        <article className="max-w-4xl mx-auto px-8 py-8">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-6">{props.title}</h1>
                <p className="text-lg text-gray-600">{props.summary}</p>
            </header>
            <img alt={props.title} className="w-full h-96 object-cover rounded-xl mb-8" src={props.imageUrl} />
            <div className="prose prose-lg max-w-none">
                <p>{props.content}</p>
            </div>
        </article>
    );
}

