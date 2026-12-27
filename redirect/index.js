// 前のリンク（prep-for-econometrics.flick-tasks.workers.dev）を開いた人を、新しいリンクの同じページへ移す。
// 前の Worker「prep-for-econometrics」の Root directory を redirect にすると、これだけが公開される。
const NEW_HOST = 'prep-for-tests.flick-tasks.workers.dev';

export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.host = NEW_HOST;
    return Response.redirect(url.toString(), 307);
  },
};
