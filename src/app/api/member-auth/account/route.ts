import { ENROLLMENT_COOKIE, MEMBER_SESSION_COOKIE, MemberAuthError, OTP_BINDING_COOKIE } from '@/lib/member-auth/policy';
import { memberCookieOptions, requireMember } from '@/lib/member-auth/session';
import { assertMemberOrigin, memberError, memberJson, memberResponse } from '@/lib/member-auth/http';
import { deleteMemberAccount } from '@/lib/member-auth/delete-account';

export async function DELETE(request: Request) {
  try {
    assertMemberOrigin(request);
    const member = await requireMember();
    const body = await memberJson(request);
    if (body.confirm !== 'HAPUS') throw new MemberAuthError(400, 'Ketik HAPUS untuk melanjutkan.', 'CONFIRMATION_REQUIRED');
    const result = await deleteMemberAccount(member.id);
    const response = memberResponse({ success: true, result });
    for (const name of [MEMBER_SESSION_COOKIE, ENROLLMENT_COOKIE, OTP_BINDING_COOKIE]) response.cookies.set(name, '', memberCookieOptions(0));
    return response;
  } catch (error) { return memberError(error); }
}
