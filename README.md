# Operelio nodes for n8n

Two n8n nodes for [Operelio](https://operelio.com), which runs inbound leads through trails: each trail reads a lead, cleans it, pushes it into your CRM and can book a call.

- **Operelio Trigger** starts a workflow when something happens in Operelio.
- **Operelio** sends a lead to a trail, or finds leads by email.

## Install

<!-- Remove this paragraph once n8n verifies the node. -->
By default, n8n only installs community nodes it has verified, and it has not verified this one yet. On a self-hosted n8n, set `N8N_UNVERIFIED_PACKAGES_ENABLED=true` until n8n verifies the node, or **Install** does not show.

On a self-hosted n8n, go to **Instance settings**, **Community nodes**, **Install**, and enter `@operelio/n8n-nodes-operelio`. See n8n's guide to [installing community nodes](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

The nodes sign in with an Operelio API key. API keys come with Operelio's Starter plan and up.

1. In Operelio, go to [Integrations, then API keys](https://operelio.com/app/api-keys).
2. Make a key with **For: n8n** and **Read and write** access, and copy it. It is shown once.
3. In n8n, add an **Operelio API** credential and paste the key. Leave API URL as it is.

n8n checks the key when you save the credential. A key made for n8n counts its subscriptions against your plan's automation connections, not its webhook endpoints.

## Operelio Trigger

Pick one event. Turning the workflow on subscribes to it in Operelio, and turning it off removes the subscription. Each delivery's signature and timestamp are checked before the workflow runs, so a changed delivery, or one more than 5 minutes old, is refused. If Operelio sends the same event again, the trigger knows it by its `id` and doesn't run the workflow a second time.

| Event | Starts when |
| --- | --- |
| Lead Held | a trail holds a lead instead of pushing it; the lead shows why |
| Lead Pushed | a trail pushes a lead into your CRM |
| Run Completed | a trail run finishes: completed, parked, failed or canceled |
| Trail Paused | a trail pauses by itself and needs attention |
| Meeting Booked | a lead books a call |
| Meeting Reminder Due | a booked call's reminder is due, a day before the call; a call booked less than a day ahead gets none |
| Meeting No-Show | a booked call is marked as a no-show |

To try a workflow, publish it, make the event happen in Operelio, then open the workflow's **Executions**. Operelio sends most events within a minute, and lead and booking events 2 to 3 minutes after they happen, so **Execute step**, which listens for only 2 minutes, can miss them. For Lead Held, send a lead with the **Operelio** node below to a trail switched on less than a week ago: in its first week, every lead waits for your yes or no.

## Operelio

- **Send to Trail:** sends one lead to a trail, which reads it and runs its steps. Add each field as a name and value, such as `email`, `first_name` or `company`. The same idempotency key sends a lead once, however many times the node runs; left empty, it uses the execution's ID and the item's number.
- **Find by Email:** finds leads from the last 90 days by email address. A lead sent a few seconds ago may not show yet. When no lead matches, the node outputs nothing and the workflow stops there. To keep going, turn on **Always Output Data** in the node's settings.

## Example workflows

- **Leads from a form to a trail:** a Typeform Trigger (or any form node), then **Operelio**, Send to Trail, with the form's email, name and company mapped to Lead Fields.
- **Tell the team about a booked call:** **Operelio Trigger** on Meeting Booked, then a Slack node that posts the lead and the call's time.
- **Follow up on held leads:** **Operelio Trigger** on Lead Held, then an email node to the lead's owner with the reason the trail held it.

## More

- [Operelio's API and webhooks](https://operelio.com/developers)
- [API endpoints guide](https://operelio.com/guides/api-endpoints)
- Help: support@operelio.com

## License

MIT
