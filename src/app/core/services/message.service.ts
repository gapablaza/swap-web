import {
  EnvironmentInjector,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import {
  Database,
  get,
  list,
  onValue,
  objectVal,
  push,
  ref,
  remove,
  serverTimestamp,
  update,
} from '@angular/fire/database';
import { Observable, combineLatest, concatMap, filter, from, map, take } from 'rxjs';

import { Message, User } from '../models';

@Injectable()
export class MessageService {
  constructor(
    private firebaseDB: Database,
    private injector: EnvironmentInjector
  ) {}

  resume(userId: number): Observable<Message[]> {
    const usersBL$ = from(
      runInInjectionContext(this.injector, () =>
        get(ref(this.firebaseDB, `userBlacklist/userId_${userId}`))
      )
    ).pipe(
      map((snapshot) => {
        const blockedUserIds: string[] = [];
        snapshot.forEach((child) => {
          if (child.key) {
            blockedUserIds.push(child.key);
          }
          return false;
        });
        return blockedUserIds;
      })
    );

    const resume$ = from(
      runInInjectionContext(this.injector, () =>
        get(ref(this.firebaseDB, `userResume/userId_${userId}`))
      )
    );

    return combineLatest([usersBL$, resume$]).pipe(
      map(([users, resume]) => {
        const messages: Message[] = [];
        resume.forEach((child) => {
          if (!users.includes(child.key || '')) {
            messages.push(child.val() as Message);
          }
          return false;
        });
        return messages.sort(
          (first, second) =>
            Number(first.timestamp || 0) - Number(second.timestamp || 0)
        );
      })
    );
  }

  unreads(userId: number): Observable<number> {
    const usersBL$ = new Observable<string[]>((subscriber) => {
      const unsubscribe = runInInjectionContext(this.injector, () =>
        onValue(
          ref(this.firebaseDB, `userBlacklist/userId_${userId}`),
          (snapshot) => {
            const blockedUserIds: string[] = [];
            snapshot.forEach((child) => {
              if (child.key) {
                blockedUserIds.push(child.key);
              }
              return false;
            });
            subscriber.next(blockedUserIds);
          },
          (error) => subscriber.error(error)
        )
      );
      return unsubscribe;
    });

    const unreads$ = new Observable<string[]>((subscriber) => {
      const unsubscribe = runInInjectionContext(this.injector, () =>
        onValue(
          ref(this.firebaseDB, `unreadUserMessages/userId_${userId}`),
          (snapshot) => {
            const unreadUserIds: string[] = [];
            snapshot.forEach((child) => {
              if (child.key) {
                unreadUserIds.push(child.key);
              }
              return false;
            });
            subscriber.next(unreadUserIds);
          },
          (error) => subscriber.error(error)
        )
      );
      return unsubscribe;
    });

    return combineLatest([usersBL$, unreads$]).pipe(
      map(([users, unreads]) =>
        unreads.reduce(
          (count, userId) => count + (users.includes(userId) ? 0 : 1),
          0
        )
      )
    );
  }

  conversation(userId: number, otherUserId: number): Observable<Message[]> {
    let usersUrl = '';
    if (userId.toString() > otherUserId.toString()) {
      usersUrl = `userId_${otherUserId}/userId_${userId}`;
    } else {
      usersUrl = `userId_${userId}/userId_${otherUserId}`;
    }

    return runInInjectionContext(this.injector, () =>
      list(ref(this.firebaseDB, `userMessages/${usersUrl}`))
    ).pipe(
      map((snapshot) => snapshot.map((mess) => mess.snapshot.val() as Message)),
      map((messages) => {
        let actualDate = '';
        return messages.map((e: Message) => {
          let tempDate = new Date(e.timestamp || 0 * 1000).toDateString();
          if (actualDate != tempDate) {
            actualDate = tempDate;
            return {
              ...e,
              newDate: true,
            };
          } else {
            return {
              ...e,
              newDate: false,
            };
          }
        });
      })
    );
  }

  send(
    user: User,
    otherUser: Pick<User, 'id' | 'displayName' | 'image' | 'disabled'>,
    message: string
  ): Observable<void> {
    let usersUrl = '';
    if (user.id.toString() > otherUser.id.toString()) {
      usersUrl = `userId_${otherUser.id}/userId_${user.id}`;
    } else {
      usersUrl = `userId_${user.id}/userId_${otherUser.id}`;
    }

    const newMessage = {
      fromUserId: user.id,
      fromUserName: user.displayName,
      fromUserImage: user.image,
      toUserId: otherUser.id,
      toUserName: otherUser.displayName,
      toUserImage: otherUser.image,
      body: message,
      timestamp: serverTimestamp(),
    };

    return from(
      runInInjectionContext(this.injector, () =>
        push(ref(this.firebaseDB, `userMessages/${usersUrl}`), newMessage)
      ).then(() => {
        let updates: any = {};
        updates[`userResume/userId_${user.id}/userId_${otherUser.id}`] = {
          ...newMessage,
          unread: true,
        };
        updates[`userResume/userId_${otherUser.id}/userId_${user.id}`] = {
          ...newMessage,
          unread: true,
        };
        updates[
          `unreadUserMessages/userId_${otherUser.id}/userId_${user.id}`
        ] = newMessage;
        return runInInjectionContext(this.injector, () => update(ref(this.firebaseDB), updates));
      })
    );
  }

  archive(userId: number, otherUserId: number): Observable<void> {
    return from(
      runInInjectionContext(this.injector, () =>
        update(
          ref(
            this.firebaseDB,
            `userResume/userId_${userId}/userId_${otherUserId}`
          ),
          { archived: true }
        )
      )
    );
  }

  cleanUnread(userId: number, otherUserId: number): Observable<unknown> {
    return runInInjectionContext(this.injector, () => {
      const unreadRef = ref(
        this.firebaseDB,
        `unreadUserMessages/userId_${userId}/userId_${otherUserId}`
      );

      return objectVal(unreadRef).pipe(
        filter((resp) => resp !== null),
        take(1),
        concatMap(() => from(remove(unreadRef)))
      );
    });
  }

  conversationArchived(
    userId: number,
    otherUserId: number
  ): Observable<boolean> {
    return runInInjectionContext(this.injector, () =>
      objectVal(ref(this.firebaseDB, `userResume/userId_${userId}/userId_${otherUserId}`))
    ).pipe(
      take(1),
      map((resp: any) => resp?.archived === true)
    );
  }
}
