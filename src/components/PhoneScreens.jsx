import APP from '../lib/appScreens'

/* `as` and the other props make the wrapper: a span on the card, a div with role img on the case page. */
export default function PhoneScreens({ as: Tag = 'div', ...props }) {
  return <Tag className="app" data-app="" {...props} dangerouslySetInnerHTML={{ __html: APP }} />
}
